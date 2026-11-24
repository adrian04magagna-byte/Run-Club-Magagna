import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { C, CoachMessage, F, HeaderStat, HeaderStats, PrimaryButton, RoadHeader, RoadScreen, Row, SectionTitle, Settle } from "@/components/run-ui";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

function shortDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" }).replace(".", "");
}

export default function PlansScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const isCoach = user?.role === "admin";
  const workouts = trpc.club.workouts.useQuery(undefined, { enabled: isCoach });
  const assignments = trpc.club.myAssignments.useQuery(undefined, { enabled: !isCoach });
  const loading = isCoach ? workouts.isLoading : assignments.isLoading;
  const nextAssignment = assignments.data?.find((assignment) => assignment.status === "assigned");
  const doneCount = (assignments.data ?? []).filter((a) => a.status === "completed").length;
  const openClub = () => router.push("/(tabs)/club");

  return (
    <RoadScreen
      header={
        <RoadHeader initial={(user?.name || "R").slice(0, 1).toUpperCase()} date={isCoach ? "Seus treinos montados" : nextAssignment ? `Próximo: ${shortDate(nextAssignment.scheduledDate)}` : "Seu caminho"} title={isCoach ? "Biblioteca" : "Planos"} onAvatarPress={() => router.push("/(tabs)/profile")}>
          <HeaderStats>
            {isCoach ? (
              <HeaderStat value={String(workouts.data?.length ?? 0)} label={workouts.data?.length === 1 ? "treino" : "treinos"} />
            ) : (
              <>
                <HeaderStat value={String(assignments.data?.length ?? 0)} label="marcados" />
                <HeaderStat value={String(doneCount)} label="feitos" />
                <HeaderStat value={String(nextAssignment?.steps.length ?? 0)} label="etapas no próximo" />
              </>
            )}
          </HeaderStats>
        </RoadHeader>
      }
    >
      {loading ? <Text style={styles.loading}>Carregando…</Text> : null}
      <PrimaryButton label={isCoach ? "Criar ou enviar treino" : "Abrir meu clube"} icon="arrow-forward" dark onPress={openClub} />

      <View style={styles.gap} />
      <SectionTitle title={isCoach ? "Treinos criados" : "Treinos marcados"} />
      {isCoach ? (
        workouts.data?.length ? (
          <View style={styles.list}>
            {workouts.data.map((workout, i) => (
              <PlanRow key={workout.id} index={i} plate={String(i + 1)} title={workout.title} detail={workout.objective} meta={`${workout.steps.length} ${workout.steps.length === 1 ? "etapa" : "etapas"} · ${workout.level}`} onPress={openClub} last={i === workouts.data.length - 1} />
            ))}
          </View>
        ) : (
          <CoachMessage label="Biblioteca vazia">Monte o primeiro treino na aba Alunos e envie para um aluno aprovado.</CoachMessage>
        )
      ) : assignments.data?.length ? (
        <View style={styles.list}>
          {assignments.data.map((assignment, i) => (
            <PlanRow key={assignment.id} index={i} plate={String(i + 1)} title={assignment.title} detail={assignment.objective} meta={shortDate(assignment.scheduledDate)} done={assignment.status === "completed"} now={assignment.id === nextAssignment?.id} onPress={openClub} last={i === assignments.data.length - 1} />
          ))}
        </View>
      ) : (
        <CoachMessage>Nenhum treino marcado ainda. Quando seu treinador enviar, ele aparece aqui.</CoachMessage>
      )}

      <View style={styles.gap} />
      <SectionTitle title="O que guia cada plano" />
      <View style={styles.guide}>
        <Row icon="heart-outline" title="Esforço sustentável" detail="Intensidade ajustada ao seu momento." />
        <Row icon="calendar-outline" title="Rotina que cabe" detail="Treinos que se encaixam na sua semana." />
        <Row icon="chatbubble-ellipses-outline" title="Orientação clara" detail="Cada etapa tem um porquê, sem jargão." />
      </View>
    </RoadScreen>
  );
}

function PlanRow({ index, plate, title, detail, meta, done, now, onPress, last }: { index: number; plate: string; title: string; detail: string; meta: string; done?: boolean; now?: boolean; onPress: () => void; last: boolean }) {
  return (
    <Settle index={index}>
      <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, last && styles.rowLast, pressed && styles.pressed]}>
        <View style={[styles.plate, now && styles.plateNow]}><Text style={[styles.plateText, now && styles.plateTextNow]}>{plate}</Text></View>
        <View style={styles.copy}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          <Text style={styles.detail} numberOfLines={2}>{detail}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.meta}>{meta}</Text>
            {done ? <Text style={styles.done}>Feito</Text> : now ? <Text style={styles.next}>Próximo</Text> : null}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={C.muted} />
      </Pressable>
    </Settle>
  );
}

const styles = StyleSheet.create({
  gap: { height: 30 },
  loading: { color: C.muted, fontFamily: F.text, fontSize: 14, marginBottom: 16 },
  list: { backgroundColor: C.road, borderRadius: 12, paddingHorizontal: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  rowLast: { borderBottomWidth: 0 },
  pressed: { opacity: 0.85 },
  plate: { width: 44, height: 34, borderRadius: 6, backgroundColor: C.asphalt, alignItems: "center", justifyContent: "center" },
  plateNow: { backgroundColor: C.lime, borderWidth: 2, borderColor: C.asphalt },
  plateText: { color: C.road, fontFamily: F.display, fontSize: 19, fontVariant: ["tabular-nums"] },
  plateTextNow: { color: C.asphalt },
  copy: { flex: 1, gap: 2 },
  title: { color: C.ink, fontFamily: F.textBold, fontSize: 16 },
  detail: { color: C.muted, fontFamily: F.text, fontSize: 13, lineHeight: 18 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  meta: { color: C.ink, fontFamily: F.displayBold, fontSize: 14, letterSpacing: 0.3, textTransform: "uppercase" },
  done: { color: C.ink, backgroundColor: C.lime, fontFamily: F.displayBold, fontSize: 13, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 3, textTransform: "uppercase", overflow: "hidden" },
  next: { color: C.road, backgroundColor: C.asphalt, fontFamily: F.displayBold, fontSize: 13, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 3, textTransform: "uppercase", overflow: "hidden" },
  guide: { backgroundColor: C.road, borderRadius: 12, paddingHorizontal: 14 },
});
