import { ScrollView, Text, View, TouchableOpacity, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useStudy } from "@/lib/study-context";
import { useState } from "react";
import { useColors } from "@/hooks/use-colors";
import { getDayAbbr, getDayName } from "@/lib/study-utils";

export default function ScheduleScreen() {
  const colors = useColors();
  const { subjects, sessions, markSessionComplete } = useStudy();
  const [selectedDay, setSelectedDay] = useState(new Date().getDay());

  const DAYS = [0, 1, 2, 3, 4, 5, 6];

  // Get sessions for selected day
  const daySessions = sessions
    .filter((s) => s.dayOfWeek === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const handleCompleteSession = async (sessionId: string) => {
    await markSessionComplete(sessionId);
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="px-6 py-6 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Study Schedule</Text>
            <Text className="text-sm text-muted">Your weekly study plan</Text>
          </View>

          {/* Day Selector */}
          <View className="gap-3">
            <Text className="text-sm font-semibold text-muted">Select a day</Text>
            <View className="flex-row gap-2">
              {DAYS.map((day) => (
                <TouchableOpacity
                  key={day}
                  onPress={() => setSelectedDay(day)}
                  style={{
                    backgroundColor: selectedDay === day ? colors.primary : colors.surface,
                    borderColor: selectedDay === day ? colors.primary : colors.border,
                    borderWidth: 1,
                  }}
                  className="flex-1 rounded-lg py-3 items-center"
                  activeOpacity={0.7}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      selectedDay === day ? "text-background" : "text-foreground"
                    }`}
                  >
                    {getDayAbbr(day)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Selected Day Title */}
          <View className="gap-2">
            <Text className="text-2xl font-bold text-foreground">{getDayName(selectedDay)}</Text>
            <Text className="text-sm text-muted">
              {daySessions.length} session{daySessions.length !== 1 ? "s" : ""}
            </Text>
          </View>

          {/* Sessions List */}
          {daySessions.length > 0 ? (
            <View className="gap-3">
              {daySessions.map((session) => {
                const subject = subjects.find((s) => s.id === session.subjectId);
                return (
                  <TouchableOpacity
                    key={session.id}
                    onPress={() => handleCompleteSession(session.id)}
                    style={{
                      borderLeftColor: subject?.color || colors.primary,
                      borderLeftWidth: 4,
                      backgroundColor: session.completed ? colors.success : colors.surface,
                      opacity: session.completed ? 0.6 : 1,
                    }}
                    className="rounded-lg p-4 gap-2"
                    activeOpacity={0.7}
                  >
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1 gap-1">
                        <Text
                          className={`text-base font-semibold ${
                            session.completed ? "text-background line-through" : "text-foreground"
                          }`}
                        >
                          {subject?.name}
                        </Text>
                        <Text
                          className={`text-sm ${
                            session.completed ? "text-background opacity-75" : "text-muted"
                          }`}
                        >
                          {session.startTime} - {session.endTime}
                        </Text>
                      </View>
                      <View
                        style={{
                          backgroundColor: session.completed ? colors.background : colors.primary,
                          borderColor: session.completed ? colors.background : colors.primary,
                          borderWidth: 2,
                        }}
                        className="rounded-full w-8 h-8 items-center justify-center"
                      >
                        <Text className="text-lg font-bold">
                          {session.completed ? "✓" : "○"}
                        </Text>
                      </View>
                    </View>

                    {session.completed && session.completedAt && (
                      <Text className="text-xs text-background opacity-75 mt-1">
                        Completed at {new Date(session.completedAt).toLocaleTimeString()}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            <View className="bg-surface rounded-lg p-8 items-center gap-3 mt-8">
              <Text className="text-4xl">✨</Text>
              <Text className="text-base font-medium text-foreground">
                No study sessions scheduled
              </Text>
              <Text className="text-sm text-muted text-center">
                Add subjects to create study sessions for this day
              </Text>
            </View>
          )}

          {/* Weekly Summary */}
          <View className="bg-surface rounded-lg p-4 gap-3 mt-8">
            <Text className="text-base font-semibold text-foreground">Weekly Summary</Text>
            <View className="gap-2">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted">Total Sessions</Text>
                <Text className="text-base font-semibold text-foreground">{sessions.length}</Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted">Completed</Text>
                <Text className="text-base font-semibold text-success">
                  {sessions.filter((s) => s.completed).length}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted">Pending</Text>
                <Text className="text-base font-semibold text-warning">
                  {sessions.filter((s) => !s.completed).length}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
