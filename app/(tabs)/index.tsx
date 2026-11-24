import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { C, CoachMessage, F, HeaderStat, HeaderStats, PrimaryButton, Road, RoadHeader, RoadScreen, RoadStep, SectionTitle, Settle, WeekScale } from "@/components/run-ui";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

const km = (meters: number) => (meters / 1000).toFixed(1).replace(".", ",");
const pace = (sec?: number | null) => (sec ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}` : undefined);

function stepDetail(step: { durationSeconds?: number | null; distanceMeters?: number | null; instruction?: string | null }) {
  const parts: string[] = [];
  if (step.distanceMeters) parts.push(step.distanceMeters >= 1000 ? `${km(step.distanceMeters)} km` : `${step.distanceMeters} m`);
  if (step.durationSeconds) parts.push(`${Math.round(step.durationSeconds / 60)} min`);
  if (step.instruction) parts.push(step.instruction);
  return parts.join(" · ") || undefined;
}

function todayLabel() {
  return new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "short" }).replace(".", "");
}

export default function TodayScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const isCoach = user?.role === "admin";
  const assignments = trpc.club.myAssignments.useQuery(undefined, { enabled: !isCoach });
  const activities = trpc.club.myActivities.useQuery(undefined, { enabled: !isCoach });
  const pending = trpc.club.pendingAthletes.useQuery(undefined, { enabled: isCoach });
  const athletes = trpc.club.athletes.useQuery(undefined, { enabled: isCoach });
  const feed = trpc.club.coachActivityFeed.useQuery(undefined, { enabled: isCoach });
  const initial = (user?.name || "R").slice(0, 1).toUpperCase();
  const openProfile = () => router.push("/(tabs)/profile");

  if (isCoach) {
    const pendingCount = pending.data?.length ?? 0;
    const toReview = feed.data?.filter((entry) => !entry.review).length ?? 0;
    const recent = feed.data?.slice(0, 4) ?? [];
    return (
      <RoadScreen
        header={
          <RoadHeader initial={initial} date={todayLabel()} title={"Sua turma\nhoje"} onAvatarPress={openProfile}>
            <HeaderStats>
              <HeaderStat value={String(athletes.data?.length ?? 0)} label="alunos" />
              <HeaderStat value={String(pendingCount)} label="pedidos" />
              <HeaderStat value={String(toReview)} label="para avaliar" />
            </HeaderStats>
          </RoadHeader>
        }
      >
        <SectionTitle title="Próxima ação" />
        <Settle index={0} style={styles.nextAction}>
          <Text style={styles.nextTitle}>{pendingCount ? "Aprovar novos alunos" : "Mandar o próximo treino"}</Text>
          <Text style={styles.nextDetail}>{pendingCount ? `${pendingCount} ${pendingCount === 1 ? "pedido aguarda" : "pedidos aguardam"} sua resposta.` : "Monte o treino e envie para a turma pela aba Alunos."}</Text>
          <PrimaryButton label="Abrir a turma" icon="arrow-forward" dark onPress={() => router.push("/(tabs)/club")} style={styles.nextButton} />
        </Settle>

        <View style={styles.gap} />
        <SectionTitle title="Atividade recente" action={recent.length ? "Ver turma" : undefined} onPress={() => router.push("/(tabs)/club")} />
        {recent.length ? (
          <View style={styles.list}>
            {recent.map(({ activity, athleteName, review }, i) => (
              <Settle key={activity.id} index={i + 1} style={[styles.listRow, i === recent.length - 1 && styles.listRowLast]}>
                <View style={styles.listCopy}>
                  <Text style={styles.listTitle} numberOfLines={1}>{athleteName || "Aluno"} · {activity.title}</Text>
                  <Text style={styles.listDetail}>{km(activity.distanceMeters)} km · {Math.floor(activity.durationSeconds / 60)} min</Text>
                </View>
                <View style={[styles.status, review ? styles.statusDone : styles.statusWait]}>
                  <Text style={[styles.statusText, !review && styles.statusTextWait]}>{review ? "Avaliado" : "Avaliar"}</Text>
                </View>
              </Settle>
            ))}
          </View>
        ) : (
          <CoachMessage label="Turma">Quando seus alunos registrarem uma corrida, ela aparece aqui para você avaliar.</CoachMessage>
        )}
      </RoadScreen>
    );
  }

  const upcoming = assignments.data?.find((assignment) => assignment.status === "assigned");
  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - 6);
  const recentActivities = (activities.data ?? []).filter((activity) => new Date(activity.completedAt) >= weekStart);
  const weekAssignments = (assignments.data ?? []).filter((assignment) => new Date(`${assignment.scheduledDate}T00:00:00`) >= weekStart);
  const weekCompleted = weekAssignments.filter((assignment) => assignment.status === "completed").length;
  const steps = upcoming?.steps ?? [];
  const totalMin = steps.reduce((total, step) => total + (step.durationSeconds ?? 0), 0) / 60;
  const totalMeters = steps.reduce((total, step) => total + (step.distanceMeters ?? 0), 0);
  const days = Array.from({ length: 7 }, (_, offset) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (6 - offset));
    return day;
  });
  const weekKm = days.map((day) => recentActivities.filter((activity) => new Date(activity.completedAt).toDateString() === day.toDateString()).reduce((total, activity) => total + activity.distanceMeters, 0) / 1000);
  const weekLabels = days.map((day) => day.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "").slice(0, 3));
  const weekTotal = weekKm.reduce((a, b) => a + b, 0);

  return (
    <RoadScreen
      header={
        <RoadHeader initial={initial} date={upcoming ? `${todayLabel()} · treino do seu treinador` : todayLabel()} title={upcoming?.title || "Sem treino\nmarcado"} onAvatarPress={openProfile}>
          <HeaderStats>
            <HeaderStat value={totalMeters ? `${km(totalMeters)} km` : "–"} label="total" />
            <HeaderStat value={totalMin ? `~${Math.round(totalMin)} min` : "–"} label="duração" />
            <HeaderStat value={`${weekCompleted} de ${weekAssignments.length}`} label="na semana" />
          </HeaderStats>
        </RoadHeader>
      }
    >
      {upcoming ? (
        <>
          {steps.length ? (
            <Road>
              {steps.map((step, i) => (
                <RoadStep key={step.id ?? i} index={i} plate={String(i + 1)} title={step.label} detail={stepDetail(step)} pace={pace(step.targetPaceSecondsPerKm)} state={i === 0 ? "now" : "next"} />
              ))}
            </Road>
          ) : null}
          <CoachMessage>{upcoming.objective}</CoachMessage>
          <PrimaryButton label="Abrir meu treino" icon="arrow-forward" dark onPress={() => router.push("/(tabs)/club")} style={styles.cta} />
        </>
      ) : (
        <>
          <CoachMessage>Seu treinador ainda não marcou o próximo treino. Assim que ele marcar, o percurso aparece aqui.</CoachMessage>
          <PrimaryButton label="Abrir meu clube" icon="arrow-forward" dark onPress={() => router.push("/(tabs)/club")} style={styles.cta} />
        </>
      )}

      <View style={styles.gap} />
      <SectionTitle title="Sua semana" action="Detalhes" onPress={() => router.push("/(tabs)/progress")} />
      <View style={styles.weekPanel}>
        <View style={styles.weekHead}>
          <Text style={styles.weekTotal}>{km(weekTotal * 1000)}<Text style={styles.weekUnit}> km</Text></Text>
          <Text style={styles.weekNote}>nos últimos 7 dias</Text>
        </View>
        <WeekScale km={weekKm} labels={weekLabels} />
      </View>
    </RoadScreen>
  );
}

const styles = StyleSheet.create({
  gap: { height: 30 },
  cta: { marginTop: 16 },
  nextAction: { backgroundColor: C.road, borderRadius: 12, padding: 16, gap: 4 },
  nextTitle: { color: C.ink, fontFamily: F.display, fontSize: 26, lineHeight: 28, textTransform: "uppercase" },
  nextDetail: { color: C.muted, fontFamily: F.text, fontSize: 15, lineHeight: 21 },
  nextButton: { marginTop: 12 },
  list: { backgroundColor: C.road, borderRadius: 12, paddingHorizontal: 14 },
  listRow: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  listRowLast: { borderBottomWidth: 0 },
  listCopy: { flex: 1, gap: 2 },
  listTitle: { color: C.ink, fontFamily: F.textBold, fontSize: 15 },
  listDetail: { color: C.muted, fontFamily: F.text, fontSize: 13, fontVariant: ["tabular-nums"] },
  status: { minWidth: 76, alignItems: "center", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 4 },
  statusDone: { backgroundColor: C.lime },
  statusWait: { backgroundColor: C.coneTint, borderWidth: 1, borderColor: C.cone },
  statusText: { color: C.ink, fontFamily: F.displayBold, fontSize: 14, letterSpacing: 0.4, textTransform: "uppercase" },
  statusTextWait: { color: C.coneInk },
  weekPanel: { backgroundColor: C.road, borderRadius: 12, padding: 16, gap: 16 },
  weekHead: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  weekTotal: { color: C.ink, fontFamily: F.display, fontSize: 44, lineHeight: 46, fontVariant: ["tabular-nums"] },
  weekUnit: { fontFamily: F.displayBold, fontSize: 22 },
  weekNote: { color: C.muted, fontFamily: F.text, fontSize: 14 },
});
