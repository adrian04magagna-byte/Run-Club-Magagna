import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { C, CoachMessage, F, HeaderStat, HeaderStats, PrimaryButton, RoadHeader, RoadScreen, SectionTitle, Settle, WeekScale } from "@/components/run-ui";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

const km = (meters: number) => (meters / 1000).toFixed(1).replace(".", ",");

export default function ProgressScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const isCoach = user?.role === "admin";
  const ownActivities = trpc.club.myActivities.useQuery(undefined, { enabled: !isCoach });
  const assignments = trpc.club.myAssignments.useQuery(undefined, { enabled: !isCoach });
  const coachFeed = trpc.club.coachActivityFeed.useQuery(undefined, { enabled: isCoach });
  const allActivities = isCoach ? (coachFeed.data ?? []).map((item) => item.activity) : (ownActivities.data ?? []);
  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - 6);
  const weekActivities = allActivities.filter((activity) => new Date(activity.completedAt) >= weekStart);
  const weekMeters = weekActivities.reduce((total, activity) => total + activity.distanceMeters, 0);
  const weekSeconds = weekActivities.reduce((total, activity) => total + activity.durationSeconds, 0);
  const averagePace = weekMeters ? Math.round((weekSeconds * 1000) / weekMeters) : null;
  const paceLabel = averagePace ? `${Math.floor(averagePace / 60)}:${String(averagePace % 60).padStart(2, "0")}` : "–";
  const weekAssignments = (assignments.data ?? []).filter((assignment) => new Date(`${assignment.scheduledDate}T00:00:00`) >= weekStart);
  const completedAssignments = weekAssignments.filter((assignment) => assignment.status === "completed").length;
  const coachReviewed = (coachFeed.data ?? []).filter((item) => item.review).length;
  const coachPending = (coachFeed.data ?? []).length - coachReviewed;
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (6 - index));
    return day;
  });
  const dayKm = days.map((day) => weekActivities.filter((activity) => new Date(activity.completedAt).toDateString() === day.toDateString()).reduce((total, activity) => total + activity.distanceMeters, 0) / 1000);
  const dayLabels = days.map((day) => day.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "").slice(0, 3));
  const loading = isCoach ? coachFeed.isLoading : ownActivities.isLoading || assignments.isLoading;

  return (
    <RoadScreen
      header={
        <RoadHeader initial={(user?.name || "R").slice(0, 1).toUpperCase()} date={isCoach ? "Movimento da turma · 7 dias" : "Seu ritmo · 7 dias"} title="Progresso" onAvatarPress={() => router.push("/(tabs)/profile")}>
          <HeaderStats>
            <HeaderStat value={`${km(weekMeters)} km`} label="em 7 dias" />
            <HeaderStat value={String(weekActivities.length)} label={weekActivities.length === 1 ? "atividade" : "atividades"} />
            <HeaderStat value={isCoach ? String(coachReviewed) : `${completedAssignments} de ${weekAssignments.length}`} label={isCoach ? "avaliadas" : "treinos feitos"} />
          </HeaderStats>
        </RoadHeader>
      }
    >
      {loading ? <Text style={styles.loading}>Carregando as atividades…</Text> : null}

      <SectionTitle title="Quilômetros por dia" />
      <Settle index={0} style={styles.panel}>
        <WeekScale km={dayKm} labels={dayLabels} />
        <Text style={styles.scaleNote}>Escala fixa de 0 a 15 km por dia, para comparar uma semana com a outra.</Text>
      </Settle>

      <View style={styles.gap} />
      <SectionTitle title={isCoach ? "Ritmo médio da turma" : "Seu ritmo médio"} />
      <Settle index={1} style={[styles.panel, styles.paceRow]}>
        <View style={styles.paceCell}>
          <Text style={styles.paceValue}>{paceLabel}</Text>
          <Text style={styles.paceUnit}>min/km</Text>
        </View>
        <Text style={styles.paceText}>{weekActivities.length ? "Média das corridas registradas nos últimos 7 dias. Use junto com a sensação de esforço." : isCoach ? "Quando a turma registrar corridas, o ritmo médio aparece aqui." : "Quando você registrar sua primeira corrida, o ritmo médio aparece aqui."}</Text>
      </Settle>

      <View style={styles.gap} />
      <CoachMessage label={isCoach ? "Leitura da turma" : "Leitura da semana"}>
        {isCoach
          ? coachPending ? `${coachPending} ${coachPending === 1 ? "corrida aguarda" : "corridas aguardam"} sua avaliação.` : "Nenhuma corrida esperando avaliação agora."
          : weekAssignments.length ? `Você fez ${completedAssignments} de ${weekAssignments.length} ${weekAssignments.length === 1 ? "treino marcado" : "treinos marcados"} nesta semana.` : "Quando seu treinador marcar treinos e você registrar as corridas, o resumo da semana aparece aqui."}
      </CoachMessage>
      <PrimaryButton label={isCoach ? "Avaliar a turma" : "Abrir meu clube"} icon="arrow-forward" dark onPress={() => router.push("/(tabs)/club")} style={styles.cta} />
    </RoadScreen>
  );
}

const styles = StyleSheet.create({
  gap: { height: 30 },
  cta: { marginTop: 16 },
  loading: { color: C.muted, fontFamily: F.text, fontSize: 14, marginBottom: 16 },
  panel: { backgroundColor: C.road, borderRadius: 12, padding: 16 },
  scaleNote: { color: C.muted, fontFamily: F.text, fontSize: 13, lineHeight: 18, marginTop: 14 },
  paceRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  paceCell: { width: 96 },
  paceValue: { color: C.ink, fontFamily: F.display, fontSize: 48, lineHeight: 50, fontVariant: ["tabular-nums"] },
  paceUnit: { color: C.muted, fontFamily: F.textSemi, fontSize: 13 },
  paceText: { flex: 1, color: C.inkSoft, fontFamily: F.text, fontSize: 14, lineHeight: 20 },
});
