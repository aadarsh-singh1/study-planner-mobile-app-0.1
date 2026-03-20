import { ScrollView, Text, View, TouchableOpacity, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useStudy } from "@/lib/study-context";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { useColors } from "@/hooks/use-colors";
import { getDayName, getDayAbbr } from "@/lib/study-utils";

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const { profile, subjects, sessions, isLoading } = useStudy();

  useEffect(() => {
    // If no profile, redirect to onboarding
    if (!isLoading && !profile) {
      router.replace("/onboarding");
    }
  }, [profile, isLoading]);

  if (isLoading) {
    return (
      <ScreenContainer className="justify-center items-center">
        <Text className="text-lg text-muted">Loading...</Text>
      </ScreenContainer>
    );
  }

  if (!profile) {
    return null;
  }

  // Get today's sessions
  const today = new Date().getDay();
  const todaySessions = sessions
    .filter((s) => s.dayOfWeek === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Calculate stats
  const totalStudyHours = (sessions.length * 60) / 60;
  const completedToday = todaySessions.filter((s) => s.completed).length;

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="px-6 py-6 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">
              Welcome, {profile.name}! 👋
            </Text>
            <Text className="text-sm text-muted">
              {getDayName(today)} • {new Date().toLocaleDateString()}
            </Text>
          </View>

          {/* Quick Stats */}
          <View className="gap-3">
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-xl p-4 gap-2">
                <Text className="text-xs text-muted font-medium">Subjects</Text>
                <Text className="text-2xl font-bold text-primary">{subjects.length}</Text>
              </View>
              <View className="flex-1 bg-surface rounded-xl p-4 gap-2">
                <Text className="text-xs text-muted font-medium">Today's Sessions</Text>
                <Text className="text-2xl font-bold text-primary">{todaySessions.length}</Text>
              </View>
              <View className="flex-1 bg-surface rounded-xl p-4 gap-2">
                <Text className="text-xs text-muted font-medium">Completed</Text>
                <Text className="text-2xl font-bold text-success">{completedToday}</Text>
              </View>
            </View>
          </View>

          {/* Today's Study Sessions */}
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-semibold text-foreground">Today's Study Plan</Text>
              <TouchableOpacity
                onPress={() => router.push("/(tabs)/schedule")}
                activeOpacity={0.7}
              >
                <Text className="text-sm font-medium text-primary">View All</Text>
              </TouchableOpacity>
            </View>

            {todaySessions.length > 0 ? (
              <View className="gap-2">
                {todaySessions.map((session) => {
                  const subject = subjects.find((s) => s.id === session.subjectId);
                  return (
                    <View
                      key={session.id}
                      style={{ borderLeftColor: subject?.color || colors.primary, borderLeftWidth: 4 }}
                      className="bg-surface rounded-lg p-4 flex-row items-center justify-between"
                    >
                      <View className="flex-1 gap-1">
                        <Text className="font-semibold text-foreground">{subject?.name}</Text>
                        <Text className="text-sm text-muted">
                          {session.startTime} - {session.endTime}
                        </Text>
                      </View>
                      <View
                        style={{
                          backgroundColor: session.completed ? colors.success : colors.primary,
                          opacity: session.completed ? 0.6 : 1,
                        }}
                        className="rounded-full w-8 h-8 items-center justify-center"
                      >
                        <Text className="text-white font-bold">
                          {session.completed ? "✓" : "→"}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View className="bg-surface rounded-lg p-6 items-center gap-2">
                <Text className="text-4xl">🎉</Text>
                <Text className="text-base font-medium text-foreground">No study sessions today</Text>
                <Text className="text-sm text-muted text-center">
                  Add subjects to create your study schedule
                </Text>
              </View>
            )}
          </View>

          {/* Action Buttons */}
          <View className="gap-3 mt-4">
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/subjects")}
              style={{ backgroundColor: colors.primary }}
              className="rounded-full py-4 items-center"
              activeOpacity={0.8}
            >
              <Text className="text-lg font-semibold text-background">+ Add Subject</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/(tabs)/schedule")}
              style={{ borderColor: colors.primary, borderWidth: 2 }}
              className="rounded-full py-4 items-center"
              activeOpacity={0.7}
            >
              <Text className="text-lg font-semibold text-primary">View Weekly Schedule</Text>
            </TouchableOpacity>
          </View>

          {/* Grade Info */}
          <View className="bg-surface rounded-lg p-4 gap-2 mt-4">
            <Text className="text-xs text-muted font-medium">Grade Level</Text>
            <Text className="text-base font-semibold text-foreground capitalize">
              {profile.gradeLevel === "high" ? "High School" : 
               profile.gradeLevel === "middle" ? "Middle School" :
               profile.gradeLevel === "elementary" ? "Elementary" : "College"}
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
