import { Ionicons } from "@expo/vector-icons";
import { useEffect, type ComponentProps, type ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";

/**
 * Corrida de Rua — asfalto, faixa branca, cimento, verde-limão como "agora/vai"
 * e laranja-cone só para a voz do treinador e o que pede atenção.
 */
export const C = {
  asphalt: "#2B2E30",
  asphaltSoft: "#3A3E41",
  road: "#F4F4EF",
  concrete: "#ECECE7",
  cone: "#FF6A2B",
  coneInk: "#B9430F",
  coneTint: "#FFE4D7",
  ink: "#1E2123",
  inkSoft: "#3C4043",
  navy: "#2B2E30",
  paper: "#ECECE7",
  white: "#F4F4EF",
  stone: "#DADBD6",
  line: "#D2D3CD",
  muted: "#5D6264",
  onAsphaltMuted: "#B9BCB6",
  lime: "#D7F752",
  limeDeep: "#A8C92B",
  coral: "#FF6A2B",
  sky: "#FFE4D7",
  skyDeep: "#FFB896",
  sand: "#E2E3DD",
} as const;

/** Barlow Condensed para títulos e números, Barlow para texto. */
export const F = {
  display: "BarlowCondensed_800ExtraBold",
  displayBold: "BarlowCondensed_700Bold",
  displayMedium: "BarlowCondensed_600SemiBold",
  text: "Barlow_500Medium",
  textRegular: "Barlow_400Regular",
  textSemi: "Barlow_600SemiBold",
  textBold: "Barlow_700Bold",
} as const;

const NUM: TextStyle = { fontVariant: ["tabular-nums"] };

type IconName = ComponentProps<typeof Ionicons>["name"];

export function Screen({ children, scroll = false, edges = ["top", "left", "right"] }: { children: ReactNode; scroll?: boolean; edges?: Edge[] }) {
  const body = scroll ? <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>{children}</ScrollView> : children;
  return <SafeAreaView edges={edges} style={styles.screen}>{body}</SafeAreaView>;
}

/** Tela com o topo de asfalto encostado nas bordas. */
export function RoadScreen({ header, children }: { header: ReactNode; children: ReactNode }) {
  return (
    <SafeAreaView edges={["left", "right"]} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.roadScroll} showsVerticalScrollIndicator={false}>
        {header}
        <View style={[styles.roadBody, styles.columnPadded]}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

/** Faixa tracejada de pista: traços de 22 com intervalo de 14. */
export function LaneDashes({ color = C.road, vertical = false, count = 14 }: { color?: string; vertical?: boolean; count?: number }) {
  return (
    <View style={[vertical ? styles.dashesV : styles.dashesH]} pointerEvents="none">
      {Array.from({ length: count }, (_, i) => <View key={i} style={[vertical ? styles.dashV : styles.dashH, { backgroundColor: color }]} />)}
    </View>
  );
}

export function RoadHeader({ initial, date, title, children, onAvatarPress }: { initial: string; date: string; title: string; children?: ReactNode; onAvatarPress?: () => void }) {
  return (
    <View style={styles.roadHeader}>
      <SafeAreaView edges={["top"]} style={styles.column}>
        <View style={styles.roadHeaderRow}>
          <Text style={styles.brand}>RUN CLUB <Text style={styles.brandLime}>MAGAGNA</Text></Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Abrir perfil" onPress={onAvatarPress} hitSlop={8} style={({ pressed }) => [styles.avatar, pressed && styles.pressed]}>
            <Text style={styles.avatarText}>{initial}</Text>
          </Pressable>
        </View>
        <Text style={styles.roadDate}>{date}</Text>
        <Text style={styles.roadTitle}>{title}</Text>
        {children}
      </SafeAreaView>
      <View style={styles.roadHeaderLane}><View style={styles.column}><LaneDashes count={12} /></View></View>
    </View>
  );
}

export function HeaderStat({ value, label }: { value: string; label: string }) {
  return <View style={styles.headerStat}><Text style={styles.headerStatValue}>{value}</Text><Text style={styles.headerStatLabel}>{label}</Text></View>;
}

export function HeaderStats({ children }: { children: ReactNode }) {
  return <View style={styles.headerStats}>{children}</View>;
}

/** Entra de baixo, uma vez, com atraso escalonado. Sem movimento se o sistema pedir. */
export function Settle({ index = 0, children, style }: { index?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  const p = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) return;
    p.value = withDelay(60 + index * 55, withTiming(1, { duration: 320, easing: Easing.out(Easing.exp) }));
  }, [index, p, reduced]);
  const anim = useAnimatedStyle(() => ({ opacity: 0.001 + p.value * 0.999, transform: [{ translateY: (1 - p.value) * 14 }] }));
  return <Animated.View style={[anim, style]}>{children}</Animated.View>;
}

export type RoadStepState = "done" | "now" | "next";

export function Road({ children }: { children: ReactNode }) {
  return (
    <View style={styles.road}>
      <View style={styles.roadLane} pointerEvents="none"><LaneDashes vertical count={30} /></View>
      {children}
    </View>
  );
}

export function RoadStep({ plate, title, detail, pace, paceUnit = "min/km", state = "next", index = 0 }: { plate: string; title: string; detail?: string; pace?: string; paceUnit?: string; state?: RoadStepState; index?: number }) {
  const now = state === "now";
  return (
    <Settle index={index} style={[styles.step, now && styles.stepNow, state === "done" && styles.stepDone]}>
      <View style={[styles.plate, now && styles.plateNow]}><Text style={[styles.plateText, now && styles.plateTextNow]}>{plate}</Text></View>
      <View style={styles.stepCopy}>
        <Text style={styles.stepTitle} numberOfLines={2}>{title}</Text>
        {detail ? <Text style={[styles.stepDetail, now && styles.stepDetailNow]} numberOfLines={2}>{detail}</Text> : null}
      </View>
      {pace ? <View style={styles.paceCell}><Text style={styles.pace}>{pace}</Text><Text style={[styles.paceUnit, now && styles.stepDetailNow]}>{paceUnit}</Text></View> : null}
    </Settle>
  );
}

/** Recado do treinador: a única voz em laranja-cone. */
export function CoachMessage({ children, label = "Recado do treinador" }: { children: ReactNode; label?: string }) {
  return (
    <View style={styles.coachMsg}>
      <View style={styles.coachMsgHead}><Ionicons name="megaphone" size={15} color={C.coneInk} /><Text style={styles.coachMsgLabel}>{label}</Text></View>
      <Text style={styles.coachMsgText}>{children}</Text>
    </View>
  );
}

/** Barras da semana numa escala fixa (0–15 km), para comparar semanas sem enganar. */
export function WeekScale({ km, labels, todayIndex = 6, maxKm = 15 }: { km: number[]; labels: string[]; todayIndex?: number; maxKm?: number }) {
  return (
    <View style={styles.weekScale}>
      {km.map((value, i) => {
        const h = value > 0 ? Math.max(6, Math.min(1, value / maxKm) * 72) : 3;
        const today = i === todayIndex;
        return (
          <View key={i} style={styles.weekCol}>
            <Text style={[styles.weekKm, value === 0 && styles.weekKmZero]}>{value > 0 ? value.toFixed(1).replace(".", ",") : "–"}</Text>
            <View style={styles.weekTrack}><View style={[styles.weekBar, { height: h }, today ? styles.weekBarToday : value > 0 ? styles.weekBarOn : styles.weekBarOff]} /></View>
            <Text style={[styles.weekDay, today && styles.weekDayToday]}>{labels[i]}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function AppMark({ inverse = false, size = 42 }: { inverse?: boolean; size?: number }) {
  const scale = size / 42;
  return (
    <View style={[styles.mark, { width: size, height: size, borderRadius: size * 0.24, backgroundColor: inverse ? C.lime : C.asphalt }]}>
      <View style={[styles.markArc, { width: 24 * scale, height: 24 * scale, borderRadius: 12 * scale, borderWidth: 5 * scale, borderColor: inverse ? C.asphalt : C.lime }]} />
      <View style={[styles.markDash, { width: 12 * scale, height: 5 * scale, right: 5 * scale, top: 12 * scale, backgroundColor: inverse ? C.asphalt : C.lime }]} />
    </View>
  );
}

export function AppHeader({ eyebrow, title, right }: { eyebrow?: string; title: string; right?: ReactNode }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerCopy}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.headerTitle}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

export function IconCircle({ name, onPress, dark = false, size = 44 }: { name: IconName; onPress?: () => void; dark?: boolean; size?: number }) {
  const inner = <Ionicons name={name} size={20} color={dark ? C.road : C.ink} />;
  if (!onPress) return <View style={[styles.iconCircle, { width: size, height: size, borderRadius: size / 2 }, dark && styles.iconCircleDark]}>{inner}</View>;
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.iconCircle, { width: size, height: size, borderRadius: size / 2 }, dark && styles.iconCircleDark, pressed && styles.pressed]}>{inner}</Pressable>;
}

export function PrimaryButton({ label, icon, onPress, dark = false, style }: { label: string; icon?: IconName; onPress: () => void; dark?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.primaryButton, dark ? styles.primaryButtonDark : styles.primaryButtonLime, style, pressed && styles.pressed]}>
      <Text style={[styles.primaryButtonText, dark && styles.primaryButtonTextDark]}>{label}</Text>
      {icon ? <Ionicons name={icon} size={20} color={dark ? C.lime : C.ink} /> : null}
    </Pressable>
  );
}

export function SecondaryButton({ label, icon, onPress }: { label: string; icon?: IconName; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
      {icon ? <Ionicons name={icon} size={18} color={C.ink} /> : null}
      <Text style={styles.secondaryButtonText}>{label}</Text>
    </Pressable>
  );
}

export function Pill({ label, tone = "light", icon }: { label: string; tone?: "light" | "lime" | "dark" | "coral"; icon?: IconName }) {
  const toneStyle = tone === "lime" ? styles.pillLime : tone === "dark" ? styles.pillDark : tone === "coral" ? styles.pillCoral : styles.pillLight;
  const textStyle = tone === "dark" ? styles.pillTextDark : tone === "coral" ? styles.pillTextCone : styles.pillText;
  const iconColor = tone === "dark" ? C.road : tone === "coral" ? C.coneInk : C.ink;
  return <View style={[styles.pill, toneStyle]}>{icon ? <Ionicons name={icon} size={13} color={iconColor} /> : null}<Text style={textStyle}>{label}</Text></View>;
}

export function SectionTitle({ title, action, onPress }: { title: string; action?: string; onPress?: () => void }) {
  return <View style={styles.sectionTitleRow}><Text style={styles.sectionTitle}>{title}</Text>{action ? <Pressable onPress={onPress} hitSlop={8} style={({ pressed }) => [styles.textAction, pressed && styles.pressed]}><Text style={styles.textActionLabel}>{action}</Text><Ionicons name="arrow-forward" size={15} color={C.ink} /></Pressable> : null}</View>;
}

export function Metric({ value, label, reverse = false, valueStyle }: { value: string; label: string; reverse?: boolean; valueStyle?: StyleProp<TextStyle> }) {
  return <View style={styles.metric}><Text style={[styles.metricValue, reverse && styles.metricValueReverse, valueStyle]}>{value}</Text><Text style={[styles.metricLabel, reverse && styles.metricLabelReverse]}>{label}</Text></View>;
}

export function MiniBarChart({ values, highlightIndex = values.length - 1 }: { values: number[]; highlightIndex?: number }) {
  return <View style={styles.bars}>{values.map((value, index) => <View key={`${value}-${index}`} style={styles.barSlot}><View style={[styles.bar, { height: Math.max(3, value) }, index === highlightIndex ? styles.barHighlight : styles.barMuted]} /></View>)}</View>;
}

export function ProgressRing({ value, label, sublabel, size = 128 }: { value: number; label: string; sublabel: string; size?: number }) {
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - value);
  return <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}><Svg width={size} height={size} style={StyleSheet.absoluteFill}><Circle cx={size / 2} cy={size / 2} r={radius} stroke={C.stone} strokeWidth={stroke} fill="none" /><Circle cx={size / 2} cy={size / 2} r={radius} stroke={C.limeDeep} strokeWidth={stroke} strokeLinecap="butt" fill="none" strokeDasharray={`${circumference} ${circumference}`} strokeDashoffset={offset} transform={`rotate(-90 ${size / 2} ${size / 2})`} /></Svg><Text style={styles.ringLabel}>{label}</Text><Text style={styles.ringSubLabel}>{sublabel}</Text></View>;
}

export function RouteSpark({ light = false, height = 92 }: { light?: boolean; height?: number }) {
  const stroke = light ? C.lime : C.asphalt;
  const dot = light ? C.road : C.lime;
  return <Svg width="100%" height={height} viewBox="0 0 320 92" preserveAspectRatio="none"><Path d="M 8 72 C 48 70, 49 22, 91 26 S 130 81, 171 64 S 195 10, 230 25 S 276 80, 314 19" fill="none" stroke={stroke} strokeWidth="5" strokeLinecap="butt" strokeDasharray="14 9" /><Circle cx="9" cy="72" r="7" fill={dot} /><Circle cx="314" cy="19" r="7" fill={dot} /></Svg>;
}

export function CoachNote({ children, label = "Treinador" }: { children: ReactNode; label?: string }) {
  return <CoachMessage label={label.charAt(0) + label.slice(1).toLowerCase()}>{children}</CoachMessage>;
}

export function Row({ icon, title, detail, accessory, onPress }: { icon: IconName; title: string; detail?: string; accessory?: ReactNode; onPress?: () => void }) {
  const content = <><View style={styles.rowIcon}><Ionicons name={icon} size={18} color={C.road} /></View><View style={styles.rowCopy}><Text style={styles.rowTitle}>{title}</Text>{detail ? <Text style={styles.rowDetail}>{detail}</Text> : null}</View>{accessory ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={C.muted} /> : null)}</>;
  if (!onPress) return <View style={styles.row}>{content}</View>;
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>{content}</Pressable>;
}

export function BackButton({ onPress, label = "Voltar" }: { onPress: () => void; label?: string }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}><Ionicons name="arrow-back" size={19} color={C.ink} /><Text style={styles.backLabel}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.concrete },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 34 },
  roadScroll: { paddingBottom: 40 },
  roadBody: { paddingHorizontal: 20, paddingTop: 22 },
  // Em tela larga (site no computador) o conteúdo fica numa coluna central.
  column: { width: "100%", maxWidth: 600, alignSelf: "center" },
  columnPadded: { width: "100%", maxWidth: 640, alignSelf: "center" },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },

  dashesH: { flexDirection: "row", justifyContent: "space-between", height: 4 },
  dashH: { width: 22, height: 4 },
  dashesV: { flex: 1, justifyContent: "space-between", width: 2 },
  dashV: { width: 2, height: 8 },

  roadHeader: { backgroundColor: C.asphalt, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 26 },
  roadHeaderRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  roadHeaderLane: { position: "absolute", left: 20, right: 20, bottom: 0, overflow: "hidden" },
  brand: { color: C.road, fontFamily: F.display, fontSize: 17, letterSpacing: 0.7 },
  brandLime: { color: C.lime },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.lime, alignItems: "center", justifyContent: "center" },
  avatarText: { color: C.asphalt, fontFamily: F.display, fontSize: 18 },
  roadDate: { marginTop: 20, color: C.onAsphaltMuted, fontFamily: F.textSemi, fontSize: 13, letterSpacing: 0.8, textTransform: "uppercase" },
  roadTitle: { marginTop: 4, color: C.road, fontFamily: F.display, fontSize: 44, lineHeight: 44, textTransform: "uppercase" },
  headerStats: { flexDirection: "row", gap: 22, marginTop: 16 },
  headerStat: { gap: 0 },
  headerStatValue: { color: C.road, fontFamily: F.displayBold, fontSize: 30, lineHeight: 32, ...NUM },
  headerStatLabel: { color: C.onAsphaltMuted, fontFamily: F.text, fontSize: 13 },

  road: { position: "relative", paddingLeft: 58 },
  roadLane: { position: "absolute", left: 18, top: 4, bottom: 4, width: 10, borderRadius: 3, backgroundColor: C.asphalt, alignItems: "center", paddingVertical: 4 },
  step: { position: "relative", marginBottom: 12, minHeight: 64, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: C.road, flexDirection: "row", alignItems: "center", gap: 12 },
  stepNow: { backgroundColor: C.lime },
  stepDone: { opacity: 0.55 },
  plate: { position: "absolute", left: -58, width: 48, height: 36, borderRadius: 6, borderWidth: 2, borderColor: C.road, backgroundColor: C.asphalt, alignItems: "center", justifyContent: "center", zIndex: 1 },
  plateNow: { backgroundColor: C.lime, borderColor: C.asphalt },
  plateText: { color: C.road, fontFamily: F.display, fontSize: 20, ...NUM },
  plateTextNow: { color: C.asphalt },
  stepCopy: { flex: 1, gap: 2 },
  stepTitle: { color: C.ink, fontFamily: F.textBold, fontSize: 16, lineHeight: 20 },
  stepDetail: { color: C.muted, fontFamily: F.text, fontSize: 13, lineHeight: 17 },
  stepDetailNow: { color: "#3E4A12" },
  paceCell: { width: 66, alignItems: "flex-end" },
  pace: { color: C.ink, fontFamily: F.displayBold, fontSize: 26, lineHeight: 28, ...NUM },
  paceUnit: { color: C.muted, fontFamily: F.textSemi, fontSize: 11 },

  coachMsg: { borderRadius: 10, borderWidth: 1.5, borderColor: C.cone, backgroundColor: C.coneTint, paddingHorizontal: 14, paddingVertical: 12, gap: 4 },
  coachMsgHead: { flexDirection: "row", alignItems: "center", gap: 6 },
  coachMsgLabel: { color: C.coneInk, fontFamily: F.textBold, fontSize: 12, letterSpacing: 0.8, textTransform: "uppercase" },
  coachMsgText: { color: C.ink, fontFamily: F.text, fontSize: 15, lineHeight: 21 },

  weekScale: { flexDirection: "row", gap: 6, alignItems: "flex-end" },
  weekCol: { flex: 1, alignItems: "center", gap: 5 },
  weekKm: { color: C.ink, fontFamily: F.displayBold, fontSize: 14, ...NUM },
  weekKmZero: { color: C.muted },
  weekTrack: { height: 72, width: "100%", justifyContent: "flex-end", borderBottomWidth: 2, borderBottomColor: C.asphalt },
  weekBar: { width: "100%", borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  weekBarOn: { backgroundColor: C.asphalt },
  weekBarOff: { backgroundColor: C.stone },
  weekBarToday: { backgroundColor: C.limeDeep },
  weekDay: { color: C.muted, fontFamily: F.textSemi, fontSize: 12, textTransform: "uppercase" },
  weekDayToday: { color: C.ink, fontFamily: F.textBold },

  mark: { alignItems: "center", justifyContent: "center", overflow: "hidden" },
  markArc: { position: "absolute", left: 7, top: 9 },
  markDash: { position: "absolute", borderRadius: 2, transform: [{ rotate: "-35deg" }] },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 4, marginBottom: 22 },
  headerCopy: { flexShrink: 1 },
  eyebrow: { color: C.muted, fontFamily: F.textSemi, fontSize: 12, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 2 },
  headerTitle: { color: C.ink, fontFamily: F.display, fontSize: 34, lineHeight: 36, textTransform: "uppercase" },
  iconCircle: { alignItems: "center", justifyContent: "center", backgroundColor: C.road, borderWidth: 1, borderColor: C.line },
  iconCircleDark: { backgroundColor: C.asphaltSoft, borderColor: C.asphaltSoft },
  primaryButton: { minHeight: 58, paddingHorizontal: 20, borderRadius: 12, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 10 },
  primaryButtonLime: { backgroundColor: C.lime },
  primaryButtonDark: { backgroundColor: C.asphalt },
  primaryButtonText: { color: C.ink, fontFamily: F.display, fontSize: 22, letterSpacing: 0.6, textTransform: "uppercase" },
  primaryButtonTextDark: { color: C.lime },
  secondaryButton: { minHeight: 52, paddingHorizontal: 18, borderRadius: 12, borderWidth: 1.5, borderColor: C.asphalt, backgroundColor: "transparent", alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 },
  secondaryButtonText: { color: C.ink, fontFamily: F.displayBold, fontSize: 18, letterSpacing: 0.4, textTransform: "uppercase" },
  pill: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  pillLight: { backgroundColor: C.road, borderWidth: 1, borderColor: C.line },
  pillLime: { backgroundColor: C.lime },
  pillDark: { backgroundColor: C.asphalt },
  pillCoral: { backgroundColor: C.coneTint, borderWidth: 1, borderColor: C.cone },
  pillText: { color: C.ink, fontFamily: F.displayBold, fontSize: 13, letterSpacing: 0.5, textTransform: "uppercase" },
  pillTextDark: { color: C.road, fontFamily: F.displayBold, fontSize: 13, letterSpacing: 0.5, textTransform: "uppercase" },
  pillTextCone: { color: C.coneInk, fontFamily: F.displayBold, fontSize: 13, letterSpacing: 0.5, textTransform: "uppercase" },
  sectionTitleRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginBottom: 12 },
  sectionTitle: { color: C.ink, fontFamily: F.display, fontSize: 24, textTransform: "uppercase" },
  textAction: { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 6, paddingLeft: 8 },
  textActionLabel: { color: C.ink, fontFamily: F.textBold, fontSize: 14 },
  metric: { gap: 0 },
  metricValue: { color: C.ink, fontFamily: F.displayBold, fontSize: 28, lineHeight: 30, ...NUM },
  metricValueReverse: { color: C.road },
  metricLabel: { color: C.muted, fontFamily: F.text, fontSize: 12 },
  metricLabelReverse: { color: C.onAsphaltMuted },
  bars: { height: 58, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 7 },
  barSlot: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
  bar: { width: "100%", maxWidth: 18, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  barHighlight: { backgroundColor: C.limeDeep },
  barMuted: { backgroundColor: C.asphalt },
  ringLabel: { color: C.ink, fontFamily: F.display, fontSize: 28, lineHeight: 30, ...NUM },
  ringSubLabel: { color: C.muted, fontFamily: F.textSemi, fontSize: 11, marginTop: 1 },
  row: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line },
  rowIcon: { width: 38, height: 38, borderRadius: 8, backgroundColor: C.asphalt, alignItems: "center", justifyContent: "center" },
  rowCopy: { flex: 1, gap: 2 },
  rowTitle: { color: C.ink, fontFamily: F.textBold, fontSize: 15 },
  rowDetail: { color: C.muted, fontFamily: F.text, fontSize: 13 },
  backButton: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 10, paddingRight: 10, marginBottom: 14 },
  backLabel: { color: C.ink, fontFamily: F.textBold, fontSize: 15 },
});
