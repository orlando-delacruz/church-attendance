import { useState, useMemo } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import Layout from "../../components/layout";
import { PageHeader } from "../../components/layout/Page";
import { Body, Grid } from "../../components/layout/Page.styled";
import LoadError from "../../components/LoadError";
import Button from "../../components/ui/Button";
import FamilyCard from "../../components/ui/FamilyCard";
import CategoryChips from "../../components/ui/CategoryChips";
import Icon from "../../components/ui/Icon";
import TickRow from "../../components/ui/TickRow";
import SearchField from "../../components/ui/SearchField";
import Skeleton from "../../components/ui/Skeleton";
import {
  getMembers,
  getTodaySession,
  saveAttendance,
} from "../../services/attendanceService";
import { getGroups } from "../../services/groupsService";
import { confirmDiscard } from "../../lib/dialogs";
import { countByCategory, dateFromParam, formatDate } from "../../lib/format";
import { useUnsavedGuard } from "../../lib/useUnsavedGuard";
import CalendarSheet from "./CalendarSheet";
import FolderList from "./FolderList";
import SavedScreen from "./SavedScreen";
import * as S from "./TakeAttendancePage.styled";

const NONE = [];

const sameIds = (a, b) => a.length === b.length && a.every((id) => b.includes(id));

function TakeAttendancePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [pickingDate, setPickingDate] = useState(false);
  const [saved, setSaved] = useState(null);
  // History's Edit button opens a date with ?date=yyyy-MM-dd.
  const [selectedDateObj, setSelectedDateObj] = useState(
    () => dateFromParam(params.get("date")) ?? new Date()
  );

  const selectedDateStr = useMemo(
    () => format(selectedDateObj, "yyyy-MM-dd"),
    [selectedDateObj]
  );
  const isToday = selectedDateStr === format(new Date(), "yyyy-MM-dd");

  // Unsaved ticks for one date. Without them the screen shows what is saved.
  const [draft, setDraft] = useState(null);

  const membersQuery = useQuery({
    queryKey: ["members"],
    queryFn: getMembers,
  });
  const members = membersQuery.data ?? NONE;

  // With groups, each one is a folder that is opened and marked.
  const groupsQuery = useQuery({ queryKey: ["groups"], queryFn: getGroups });
  const groups = groupsQuery.data?.groups ?? NONE;

  // gcTime 0: a revisited date is always loaded again, never shown from cache.
  const sessionQuery = useQuery({
    queryKey: ["today-session", selectedDateStr],
    queryFn: () => getTodaySession(selectedDateStr),
    staleTime: 0,
    gcTime: 0,
  });
  const session = sessionQuery.data; // undefined: not loaded, null: none yet

  const savedIds = useMemo(
    () =>
      session?.attendance_records
        ?.filter((r) => r.present)
        .map((r) => r.member_id) ?? NONE,
    [session]
  );

  const hasDraft = draft?.date === selectedDateStr;
  const presentIds = hasDraft ? draft.ids : savedIds;
  const isUpdate = Boolean(session);
  const isReady =
    session !== undefined && membersQuery.data !== undefined && groupsQuery.data !== undefined;
  const loadFailed =
    sessionQuery.isLoadingError || membersQuery.isLoadingError || groupsQuery.isLoadingError;

  // One folder per group, and one for people without a group so no one is missed.
  const folders = useMemo(() => {
    if (!groups.length) return NONE;
    const byName = (a, b) => a.name.localeCompare(b.name);
    const rest = members.filter((m) => !groups.some((g) => g.id === m.group_id)).sort(byName);
    const made = groups.map((g) => ({
      id: g.id,
      name: g.name,
      photo: g.photo,
      members: members.filter((m) => m.group_id === g.id).sort(byName),
    }));
    return rest.length ? [...made, { id: "none", name: "No group", members: rest }] : made;
  }, [groups, members]);
  const folder = folders.find((f) => f.id === params.get("group"));

  // The folder is in the address, so the phone's Back button closes it.
  const openFolder = (id) => {
    const next = new URLSearchParams(params);
    next.set("group", id);
    setSearch("");
    setParams(next, { state: { inFolder: true } });
  };
  const closeFolder = () => {
    if (location.state?.inFolder) return navigate(-1);
    const next = new URLSearchParams(params);
    next.delete("group");
    setParams(next, { replace: true });
  };

  const submit = useMutation({
    mutationFn: ({ date, ids }) => saveAttendance(date, ids),
    // Keep the ticks until the save succeeds, so a failed save can be retried.
    onMutate: ({ date, ids }) => setDraft({ date, ids }),
    onSuccess: async (result, variables) => {
      await Promise.all(
        ["today-session", "recent-sessions", "all-sessions", "session-detail"].map(
          (key) => queryClient.invalidateQueries({ queryKey: [key] })
        )
      );
      setDraft(null);
      setSaved({
        totals: countByCategory(members.filter((m) => variables.ids.includes(m.id))),
        date: variables.date,
        queued: result.queued,
      });
    },
  });
  const isSaving = submit.isPending;

  const isDirty = hasDraft && (submit.isError || !sameIds(draft.ids, savedIds));
  useUnsavedGuard(isDirty);

  const setPresentIds = (update) => {
    if (isSaving) return;
    setDraft((prev) => ({
      date: selectedDateStr,
      ids: update(prev?.date === selectedDateStr ? prev.ids : savedIds),
    }));
  };

  const handleDateChange = async (date) => {
    if (format(date, "yyyy-MM-dd") !== selectedDateStr) {
      if (isDirty && !(await confirmDiscard())) return;
      setDraft(null);
      submit.reset();
      setSelectedDateObj(date);
    }
    setPickingDate(false);
  };

  const toggleMember = (memberId) => {
    setPresentIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const toggleFamily = (familyMembers) => {
    const familyIds = familyMembers.map((m) => m.id);
    setPresentIds((prev) => {
      const allPresent = familyIds.every((id) => prev.includes(id));
      return allPresent
        ? prev.filter((id) => !familyIds.includes(id))
        : [...new Set([...prev, ...familyIds])];
    });
  };

  const groupedMembers = useMemo(() => {
    const filtered = members.filter((m) => {
      const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === "All" || m.category === filter;
      return matchSearch && matchFilter;
    });
    // Grouped by ID: two families can share a name.
    const groups = new Map();
    for (const member of filtered) {
      const id = member.family_id ?? "others";
      if (!groups.has(id)) {
        groups.set(id, {
          id,
          name: member.families?.family_name || "Others",
          members: [],
        });
      }
      groups.get(id).members.push(member);
    }
    return [...groups.values()];
  }, [members, search, filter]);

  const totals = useMemo(
    () => countByCategory(members.filter((m) => presentIds.includes(m.id))),
    [presentIds, members]
  );

  const save = () => {
    if (queryClient.isMutating()) return;
    submit.mutate({ date: selectedDateStr, ids: presentIds });
  };

  const row = (member, note) => (
    <TickRow
      key={member.id}
      person={member}
      note={note}
      on={presentIds.includes(member.id)}
      onChange={() => toggleMember(member.id)}
    />
  );

  if (saved) {
    return (
      <SavedScreen
        totals={saved.totals}
        queued={saved.queued}
        when={saved.date === format(new Date(), "yyyy-MM-dd") ? "today" : `on ${formatDate(saved.date)}`}
        onDone={() => navigate("/dashboard")}
      />
    );
  }

  return (
    <Layout hideNav>
      <PageHeader
        title={folder ? folder.name : "Who is here?"}
        subtitle={
          folder
            ? `${folder.members.filter((m) => presentIds.includes(m.id)).length} of ${folder.members.length} here`
            : isUpdate
              ? "Already saved. You are changing it."
              : folders.length
                ? "Open a group to mark it."
                : undefined
        }
        top={
          folder && (
            <S.Back type="button" onClick={closeFolder}>
              <Icon name="back" size={22} />
              All groups
            </S.Back>
          )
        }
        action={
          <S.Close type="button" aria-label="Close" onClick={() => navigate("/dashboard")}>
            <Icon name="x" />
          </S.Close>
        }
      >
        <S.DateButton type="button" onClick={() => setPickingDate(true)}>
          <Icon name="cal" size={22} />
          {isToday ? `Today, ${format(selectedDateObj, "MMM d")}` : formatDate(selectedDateStr)}
          <span>Change</span>
        </S.DateButton>
      </PageHeader>

      <Body>
        {loadFailed ? (
          <LoadError
            onRetry={() => {
              membersQuery.refetch();
              sessionQuery.refetch();
              groupsQuery.refetch();
            }}
          />
        ) : !isReady ? (
          <Skeleton rows={4} />
        ) : folder ? (
          <FolderList
            folder={folder}
            presentIds={presentIds}
            onToggleAll={() => toggleFamily(folder.members)}
            row={row}
          />
        ) : folders.length ? (
          <>
            <SearchField label="Search a name" value={search} onChange={setSearch} />
            <FolderList.Folders
              folders={folders}
              search={search}
              presentIds={presentIds}
              onOpen={openFolder}
              row={row}
            />
          </>
        ) : (
          <>
            <S.Hint>
              <Icon name="tap" size={22} />
              Tap a name if the person is here.
            </S.Hint>
            <SearchField label="Search a name" value={search} onChange={setSearch} />
            <CategoryChips value={filter} onChange={setFilter} />

            {groupedMembers.length === 0 && <S.Note>No one found.</S.Note>}
            <Grid>
              {groupedMembers.map(({ id, name, members: family }) => {
                const ids = family.map((m) => m.id);
                const count = ids.filter((i) => presentIds.includes(i)).length;
                const full = count === ids.length;
                return (
                  <FamilyCard
                    key={id}
                    name={name}
                    detail={`${count} of ${ids.length}`}
                    action={
                      <S.AllHere type="button" $full={full} onClick={() => toggleFamily(family)}>
                        {full ? "Clear" : "All here"}
                      </S.AllHere>
                    }
                  >
                    {family.map((member) => row(member))}
                  </FamilyCard>
                );
              })}
            </Grid>
          </>
        )}
      </Body>
      <S.ListEnd />

      <S.SaveBar>
        <p>
          <strong data-testid="present-count">{totals.total}</strong>
          {totals.total === 1 ? "person here" : "people here"}
        </p>
        <Button icon="check" onClick={save} disabled={!isReady || isSaving}>
          {isSaving ? "Saving…" : "Save attendance"}
        </Button>
      </S.SaveBar>

      {pickingDate && (
        <CalendarSheet
          selected={selectedDateObj}
          onPick={handleDateChange}
          onClose={() => setPickingDate(false)}
        />
      )}
    </Layout>
  );
}

export default TakeAttendancePage;
