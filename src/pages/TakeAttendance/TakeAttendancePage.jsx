import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DatePicker from "react-datepicker";
import { format } from "date-fns";
import Swal from "sweetalert2";
import Layout from "../../components/layout";
import {
  getMembers,
  getOrCreateSession,
  getTodaySession,
  saveAttendance,
} from "../../services/attendanceService";
import { LoadingSpinner } from "../../components/loading/loading";
import * as S from "./TakeAttendancePage.styled";
import "react-datepicker/dist/react-datepicker.css";

const FILTERS = ["All", "Youth", "Adult", "Children"];

function TakeAttendancePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedDateObj, setSelectedDateObj] = useState(new Date());

  const selectedDateStr = useMemo(
    () => format(selectedDateObj, "yyyy-MM-dd"),
    [selectedDateObj]
  );

  const [isUpdate, setIsUpdate] = useState(false);
  const [presentIds, setPresentIds] = useState([]);
  const [loadedDateStr, setLoadedDateStr] = useState(null);

  const todayFormatted = format(selectedDateObj, "MMMM d, yyyy");

  const { data: members = [], isLoading: membersLoading } = useQuery({
    queryKey: ["members"],
    queryFn: getMembers,
  });

  const { data: todaySession, isLoading: sessionLoading } = useQuery({
    queryKey: ["today-session", selectedDateStr],
    queryFn: () => getTodaySession(selectedDateStr),
    staleTime: 0,
  });

  useEffect(() => {
    if (loadedDateStr === selectedDateStr) return;
    if (todaySession === undefined) return;

    setLoadedDateStr(selectedDateStr);

    if (todaySession) {
      const existingIds =
        todaySession.attendance_records
          ?.filter((r) => r.present)
          .map((r) => r.member_id) || [];
      setPresentIds(existingIds);
      setIsUpdate(true);
    } else {
      setPresentIds([]);
      setIsUpdate(false);
    }
  }, [todaySession, selectedDateStr, loadedDateStr]);

  const handleDateChange = (date) => {
    setSelectedDateObj(date);
    setPresentIds([]);
    setIsUpdate(false);
    setLoadedDateStr(null);
    queryClient.invalidateQueries([
      "today-session",
      format(date, "yyyy-MM-dd"),
    ]);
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

  const isFamilyAllPresent = (familyMembers) =>
    familyMembers.every((m) => presentIds.includes(m.id));

  const isFamilyPartial = (familyMembers) => {
    const some = familyMembers.some((m) => presentIds.includes(m.id));
    const notAll = !familyMembers.every((m) => presentIds.includes(m.id));
    return some && notAll;
  };

  const groupedMembers = useMemo(() => {
    const filtered = members.filter((m) => {
      const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === "All" || m.category === filter;
      return matchSearch && matchFilter;
    });
    return filtered.reduce((groups, member) => {
      const familyName = member.families?.family_name || "Others";
      if (!groups[familyName]) groups[familyName] = [];
      groups[familyName].push(member);
      return groups;
    }, {});
  }, [members, search, filter]);

  const totals = useMemo(() => {
    const presentMembers = members.filter((m) => presentIds.includes(m.id));
    return {
      total: presentMembers.length,
      youth: presentMembers.filter((m) => m.category === "Youth").length,
      adult: presentMembers.filter((m) => m.category === "Adult").length,
      children: presentMembers.filter((m) => m.category === "Children").length,
    };
  }, [presentIds, members]);

  const { mutate: submitAttendance, isLoading: isSaving } = useMutation({
    mutationFn: async () => {
      const session = await getOrCreateSession(selectedDateStr);
      await saveAttendance(session.id, presentIds);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["recent-sessions"]);
      queryClient.invalidateQueries(["today-session"]);
      Swal.fire({
        icon: "success",
        title: isUpdate ? "Attendance Updated!" : "Attendance Saved!",
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true,
      }).then(() => navigate("/dashboard"));
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.message,
        confirmButtonColor: "#F9A825",
      });
    },
  });

  const isLoading = membersLoading || sessionLoading;

  const clearAll = () => {
    setPresentIds([]);
  };

  return (
    <Layout>
      <S.BackButton onClick={() => navigate(-1)}>
        <span className="icon-bg">
          <Icon
            icon="mdi:chevron-left"
            width={14}
            height={14}
            color="#ffffff"
          />
        </span>
        Back
      </S.BackButton>

      <S.DateHeader>
        <S.PageDate>
          <Icon
            icon="tabler:checklist"
            width={24}
            height={24}
            color="#F9A825"
          />
          {todayFormatted}
        </S.PageDate>
        <S.PageSubtitle>
          {isUpdate ? "Update attendance" : "Take attendance"}
        </S.PageSubtitle>
      </S.DateHeader>

      <S.AttendanceSection>
        <S.SectionHeader>
          <Icon
            icon="clarity:note-line"
            width={20}
            height={20}
            color="#F9A825"
          />
          <S.SectionTitle>
            {isUpdate ? "Update Attendance" : "New Attendance"}
          </S.SectionTitle>
        </S.SectionHeader>

        <S.DateRow>
          <S.DateLabel htmlFor="date-picker">Select Date:</S.DateLabel>
          <S.StyledDatePickerWrapper>
            <DatePicker
              selected={selectedDateObj}
              onChange={handleDateChange}
              dateFormat="MMMM d, yyyy"
              maxDate={new Date()}
              placeholderText="Choose a date"
              id="date-picker"
              className="custom-datepicker-input"
              calendarClassName="custom-calendar"
              popperProps={{ strategy: "fixed" }}
            />
          </S.StyledDatePickerWrapper>
        </S.DateRow>
      </S.AttendanceSection>

      <S.SearchRow>
        <S.SearchWrapper>
          <S.SearchInput
            placeholder="Search member..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <S.SearchIconButton>
            <Icon icon="mdi:magnify" width={20} height={20} color="#ffffff" />
          </S.SearchIconButton>
        </S.SearchWrapper>
      </S.SearchRow>

      <S.FilterRow>
        {FILTERS.map((f) => (
          <S.FilterButton
            key={f}
            $active={filter === f}
            onClick={() => setFilter(f)}
          >
            {f}
          </S.FilterButton>
        ))}
      </S.FilterRow>

      {isLoading && <LoadingSpinner size={40} />}

      <S.MemberList>
        {Object.entries(groupedMembers).map(([familyName, familyMembers]) => {
          const allPresent = isFamilyAllPresent(familyMembers);
          const partial = isFamilyPartial(familyMembers);
          return (
            <S.FamilyGroup key={familyName}>
              <S.FamilyHeader onClick={() => toggleFamily(familyMembers)}>
                <S.FamilyName>{familyName}</S.FamilyName>
                <S.FamilyCheckbox $allPresent={allPresent} $partial={partial}>
                  {allPresent ? (
                    <Icon icon="mdi:check" width={12} color="#fff" />
                  ) : partial ? (
                    "−"
                  ) : (
                    ""
                  )}
                </S.FamilyCheckbox>
              </S.FamilyHeader>

              <S.MemberRows>
                {familyMembers.map((member) => {
                  const present = presentIds.includes(member.id);
                  return (
                    <S.MemberItem
                      key={member.id}
                      onClick={() => toggleMember(member.id)}
                    >
                      <S.MemberCheckbox $present={present}>
                        {present && (
                          <Icon icon="mdi:check" width={12} color="#fff" />
                        )}
                      </S.MemberCheckbox>
                      <S.MemberName>{member.name}</S.MemberName>
                      <S.MemberCategory>({member.category})</S.MemberCategory>
                    </S.MemberItem>
                  );
                })}
              </S.MemberRows>
            </S.FamilyGroup>
          );
        })}
      </S.MemberList>

      <S.SummaryBar>
        <S.SummaryStats>
          <S.SummaryLine>
            <span className="label total-label">Total: </span>
            <span className="value total-value">{totals.total}</span>
          </S.SummaryLine>
          <S.SummaryLine>
            <span className="label">Youth: </span>
            <span className="value">{totals.youth}</span>
            {"  "}
            <span className="label">Adult: </span>
            <span className="value">{totals.adult}</span>
            {"  "}
            <span className="label">Children: </span>
            <span className="value">{totals.children}</span>
          </S.SummaryLine>
        </S.SummaryStats>
        <S.ButtonGroup>
          <S.ClearButton onClick={clearAll} disabled={presentIds.length === 0}>
            <Icon icon="mdi:close-circle-outline" width={18} height={18} />
            Clear Check
          </S.ClearButton>
          <S.SubmitButton onClick={() => submitAttendance()} disabled={isSaving}>
            <Icon icon="material-symbols:check-rounded" width={18} height={18} />
            {isSaving ? "Saving..." : isUpdate ? "Update" : "Submit"}
          </S.SubmitButton>
        </S.ButtonGroup>
      </S.SummaryBar>
    </Layout>
  );
}

export default TakeAttendancePage;