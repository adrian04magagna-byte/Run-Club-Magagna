import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { Redirect, Tabs } from "expo-router";
import { ActivityIndicator, Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { C, F } from "@/components/run-ui";
import { HapticTab } from "@/components/haptic-tab";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { user, loading } = useAuth();
  const athleteStatus = trpc.account.status.useQuery(undefined, { enabled: Boolean(user) && user?.role !== "admin" });
  const bottomPadding = Platform.OS === "web" ? 11 : Math.max(insets.bottom, 8);
  const tabBarHeight = 68 + bottomPadding;

  if (loading || (user && user.role !== "admin" && (athleteStatus.isLoading || athleteStatus.isFetching))) return <View style={styles.loading}><ActivityIndicator size="large" color={C.ink} /></View>;
  if (!user) return <Redirect href="/login" />;
  if (user.role !== "admin" && athleteStatus.data?.status !== "approved") {
    if (athleteStatus.data?.status === "pending") return <Redirect href={{ pathname: "/pending", params: { email: user.email ?? "" } }} />;
    const reason = athleteStatus.data?.status === "rejected" ? "rejected" : "not-athlete";
    return <Redirect href={{ pathname: "/login", params: { reason } }} />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarActiveTintColor: C.ink,
        tabBarInactiveTintColor: C.muted,
        tabBarIconStyle: styles.tabIcon,
        // Sem isto, em tela larga (site no computador) o rótulo vai para o lado do ícone.
        tabBarLabelPosition: "below-icon",        tabBarStyle: [styles.tabBar, { height: tabBarHeight, paddingBottom: bottomPadding }],
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Hoje", tabBarIcon: ({ focused }) => <TabChip focused={focused} name={focused ? "home" : "home-outline"} /> }} />
      <Tabs.Screen name="progress" options={{ title: "Progresso", tabBarIcon: ({ focused }) => <TabChip focused={focused} name={focused ? "analytics" : "analytics-outline"} /> }} />
      <Tabs.Screen name="plans" options={{ title: "Planos", tabBarIcon: ({ focused }) => <TabChip focused={focused} name={focused ? "map" : "map-outline"} /> }} />
      <Tabs.Screen name="club" options={{ title: user.role === "admin" ? "Alunos" : "Meu clube", tabBarIcon: ({ focused }) => <TabChip focused={focused} name={focused ? "people" : "people-outline"} /> }} />
      <Tabs.Screen name="profile" options={{ title: "Perfil", tabBarIcon: ({ focused }) => <TabChip focused={focused} name={focused ? "person" : "person-outline"} /> }} />
    </Tabs>
  );
}

function TabChip({ focused, name }: { focused: boolean; name: ComponentProps<typeof Ionicons>["name"] }) {
  return <View style={[styles.chip, focused && styles.chipOn]}><Ionicons name={name} size={20} color={focused ? C.road : C.muted} />{focused ? <View style={styles.chipLine} /> : null}</View>;
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.concrete },
  tabBar: { paddingTop: 8, backgroundColor: C.road, borderTopColor: C.line, borderTopWidth: 1, elevation: 0 },
  tabLabel: { fontFamily: F.textBold, fontSize: 11, marginTop: 2 },
  tabIcon: { marginTop: 0 },
  chip: { width: 46, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  chipOn: { backgroundColor: C.asphalt },
  chipLine: { position: "absolute", left: 0, right: 0, bottom: 0, height: 4, backgroundColor: C.lime },
});
