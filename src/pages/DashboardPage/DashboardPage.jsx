// src/pages/DashboardPage/DashboardPage.jsx
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import Layout from "../../components/layout";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";
import * as S from "./DashboardPage.styled";
import STAT_CARDS from "../../data/dashboardData";
import { LoadingSpinner } from "../../components/loading/loading";
import LoadError from "../../components/LoadError";

/* ─── Stat card config ───────────────────────────────────── */

function DashboardPage() {
  const navigate = useNavigate();

  const { data: recentSessions, isLoading, isLoadingError, refetch } = useQuery({
    queryKey: ["recent-sessions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("attendance_sessions")
        .select(
          `
          *,
          attendance_records (
            present,
            members (category)
          )
        `,
        )
        .order("date", { ascending: false })
        .limit(5);

      if (error) throw error;
      return data;
    },
  });

  const computeTotals = (session) => {
    const records = session.attendance_records?.filter((r) => r.present) || [];
    return {
      total: records.length,
      youth: records.filter((r) => r.members?.category === "Youth").length,
      adult: records.filter((r) => r.members?.category === "Adult").length,
      children: records.filter((r) => r.members?.category === "Children")
        .length,
    };
  };

  const latestSession = recentSessions?.[0];
  const latestTotals = latestSession ? computeTotals(latestSession) : null;

  const formatDate = (dateStr) =>
    new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  return (
    <Layout>
      {/* ── Page Title ── */}
      <S.PageTitle>
        <Icon icon="octicon:log-16" width={24} height={24} color="#F9A825" />
        Sabbath School Attendance
      </S.PageTitle>

      {isLoadingError && <LoadError onRetry={refetch} />}

      {/* ── Today's Summary ── */}
      <S.SummarySection>
        <S.SectionHeading>
          <Icon icon="si:book-line" width={20} height={20} color="#F9A825" />
          <S.SectionHeadingText>Latest Attendance Summary</S.SectionHeadingText>
          {latestSession && (
            <S.LatestDateText>
              Date: {formatDate(latestSession.date)}
            </S.LatestDateText>
          )}
        </S.SectionHeading>

        <S.StatCardsWrapper>
          {STAT_CARDS.map(({ key, label, icon, iconColor, gradient }) => (
            <S.StatCard key={key} $gradient={gradient}>
              <Icon icon={icon} width={18} height={18} color={iconColor} />
              <S.StatLabel>{label}</S.StatLabel>
              <S.StatNumber>{latestTotals?.[key] ?? "—"}</S.StatNumber>
            </S.StatCard>
          ))}
        </S.StatCardsWrapper>

        <S.TakeAttendanceButton onClick={() => navigate("/attendance/take")}>
          Take Attendance
        </S.TakeAttendanceButton>
      </S.SummarySection>

      {/* ── Recent Attendance ── */}
      <S.RecentSection>
        <S.SectionHeading>
          <Icon
            icon="solar:calendar-broken"
            width={20}
            height={20}
            color="#F9A825"
          />
          <S.SectionHeadingText>Recent Attendance</S.SectionHeadingText>
        </S.SectionHeading>

        <S.Table>
          {/* Header row */}
          <S.TableRow>
            <S.TableCell $header>Date</S.TableCell>
            <S.TableCell $header>Total</S.TableCell>
          </S.TableRow>

          {/* Data rows */}
          {isLoading && (
            <S.TableRow>
              <S.TableCell style={{ flex: 2, borderLeft: "none" }}>
                <LoadingSpinner size={30} />
              </S.TableCell>
            </S.TableRow>
          )}

          {recentSessions?.map((session, idx) => {
            const totals = computeTotals(session);
            const striped = idx % 2 !== 0;
            return (
              <S.TableRow
                key={session.id}
                $striped={striped}
                onClick={() => navigate(`/history/${session.id}`)}
                style={{ cursor: "pointer" }}
              >
                <S.TableCell $striped={striped}>
                  {formatDate(session.date)}
                </S.TableCell>
                <S.TableCell $striped={striped}>{totals.total}</S.TableCell>
              </S.TableRow>
            );
          })}
        </S.Table>

        <S.ViewAllButton onClick={() => navigate("/history")}>
          View All History
        </S.ViewAllButton>
      </S.RecentSection>
    </Layout>
  );
}

export default DashboardPage;
