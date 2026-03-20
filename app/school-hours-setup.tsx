import { ScrollView, Text, View, TouchableOpacity, Platform } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useStudy } from "@/lib/study-context";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useColors } from "@/hooks/use-colors";
import { timeToMinutes, minutesToTime } from "@/lib/study-utils";

export default function SchoolHoursSetupScreen() {
  const router = useRouter();
  const colors = useColors();
  const { profile, setProfile } = useStudy();

  const [schoolStart, setSchoolStart] = useState(profile?.schoolStartTime || "08:00");
  const [schoolEnd, setSchoolEnd] = useState(profile?.schoolEndTime || "15:00");
  const [weekendDays, setWeekendDays] = useState(profile?.weekendDays || [0, 6]);

  const handleTimeChange = (type: "start" | "end", hours: number, minutes: number) => {
    const time = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    if (type === "start") {
      setSchoolStart(time);
    } else {
      setSchoolEnd(time);
    }
  };

  const toggleWeekendDay = (day: number) => {
    setWeekendDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSave = async () => {
    if (profile) {
      const updatedProfile = {
        ...profile,
        schoolStartTime: schoolStart,
        schoolEndTime: schoolEnd,
        weekendDays,
        updatedAt: Date.now(),
      };
      await setProfile(updatedProfile);
      router.replace("/(tabs)");
    }
  };

  const parseTime = (time: string) => {
    const [h, m] = time.split(":").map(Number);
    return { hours: h, minutes: m };
  };

  const startTime = parseTime(schoolStart);
  const endTime = parseTime(schoolEnd);

  const WEEKDAYS = [
    { day: 0, label: "Sunday" },
    { day: 1, label: "Monday" },
    { day: 2, label: "Tuesday" },
    { day: 3, label: "Wednesday" },
    { day: 4, label: "Thursday" },
    { day: 5, label: "Friday" },
    { day: 6, label: "Saturday" },
  ];

  return (
    <ScreenContainer containerClassName="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 px-6 py-8 gap-8">
          <View className="items-center gap-2">
            <Text className="text-3xl font-bold text-foreground">School Hours</Text>
            <Text className="text-sm text-muted">
              Set your school times so we can plan study around them
            </Text>
          </View>

          {/* School Start Time */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">School Starts</Text>
            <View className="bg-surface rounded-xl p-4 gap-4">
              <Text className="text-3xl font-bold text-primary text-center">
                {String(startTime.hours).padStart(2, "0")}:{String(startTime.minutes).padStart(2, "0")}
              </Text>
              <View className="flex-row gap-4 justify-center">
                <View className="flex-1 gap-2">
                  <Text className="text-xs text-muted text-center">Hours</Text>
                  <View className="flex-row gap-2">
                    <TouchableOpacity
                      onPress={() =>
                        handleTimeChange(
                          "start",
                          Math.max(0, startTime.hours - 1),
                          startTime.minutes
                        )
                      }
                      className="flex-1 bg-primary rounded-lg py-2 items-center"
                      activeOpacity={0.7}
                    >
                      <Text className="text-lg font-bold text-background">−</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() =>
                        handleTimeChange(
                          "start",
                          Math.min(23, startTime.hours + 1),
                          startTime.minutes
                        )
                      }
                      className="flex-1 bg-primary rounded-lg py-2 items-center"
                      activeOpacity={0.7}
                    >
                      <Text className="text-lg font-bold text-background">+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <View className="flex-1 gap-2">
                  <Text className="text-xs text-muted text-center">Minutes</Text>
                  <View className="flex-row gap-2">
                    <TouchableOpacity
                      onPress={() =>
                        handleTimeChange(
                          "start",
                          startTime.hours,
                          Math.max(0, startTime.minutes - 15)
                        )
                      }
                      className="flex-1 bg-primary rounded-lg py-2 items-center"
                      activeOpacity={0.7}
                    >
                      <Text className="text-lg font-bold text-background">−</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() =>
                        handleTimeChange(
                          "start",
                          startTime.hours,
                          Math.min(45, startTime.minutes + 15)
                        )
                      }
                      className="flex-1 bg-primary rounded-lg py-2 items-center"
                      activeOpacity={0.7}
                    >
                      <Text className="text-lg font-bold text-background">+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* School End Time */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">School Ends</Text>
            <View className="bg-surface rounded-xl p-4 gap-4">
              <Text className="text-3xl font-bold text-primary text-center">
                {String(endTime.hours).padStart(2, "0")}:{String(endTime.minutes).padStart(2, "0")}
              </Text>
              <View className="flex-row gap-4 justify-center">
                <View className="flex-1 gap-2">
                  <Text className="text-xs text-muted text-center">Hours</Text>
                  <View className="flex-row gap-2">
                    <TouchableOpacity
                      onPress={() =>
                        handleTimeChange(
                          "end",
                          Math.max(0, endTime.hours - 1),
                          endTime.minutes
                        )
                      }
                      className="flex-1 bg-primary rounded-lg py-2 items-center"
                      activeOpacity={0.7}
                    >
                      <Text className="text-lg font-bold text-background">−</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() =>
                        handleTimeChange(
                          "end",
                          Math.min(23, endTime.hours + 1),
                          endTime.minutes
                        )
                      }
                      className="flex-1 bg-primary rounded-lg py-2 items-center"
                      activeOpacity={0.7}
                    >
                      <Text className="text-lg font-bold text-background">+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <View className="flex-1 gap-2">
                  <Text className="text-xs text-muted text-center">Minutes</Text>
                  <View className="flex-row gap-2">
                    <TouchableOpacity
                      onPress={() =>
                        handleTimeChange(
                          "end",
                          endTime.hours,
                          Math.max(0, endTime.minutes - 15)
                        )
                      }
                      className="flex-1 bg-primary rounded-lg py-2 items-center"
                      activeOpacity={0.7}
                    >
                      <Text className="text-lg font-bold text-background">−</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() =>
                        handleTimeChange(
                          "end",
                          endTime.hours,
                          Math.min(45, endTime.minutes + 15)
                        )
                      }
                      className="flex-1 bg-primary rounded-lg py-2 items-center"
                      activeOpacity={0.7}
                    >
                      <Text className="text-lg font-bold text-background">+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Weekend Days */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">No School Days</Text>
            <View className="gap-2">
              {WEEKDAYS.map((weekday) => (
                <TouchableOpacity
                  key={weekday.day}
                  onPress={() => toggleWeekendDay(weekday.day)}
                  style={{
                    backgroundColor: weekendDays.includes(weekday.day)
                      ? colors.primary
                      : colors.surface,
                  }}
                  className="rounded-lg p-4 flex-row items-center justify-between"
                  activeOpacity={0.7}
                >
                  <Text
                    className={`text-base font-medium ${
                      weekendDays.includes(weekday.day)
                        ? "text-background"
                        : "text-foreground"
                    }`}
                  >
                    {weekday.label}
                  </Text>
                  <Text className="text-xl">
                    {weekendDays.includes(weekday.day) ? "✓" : "○"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            onPress={handleSave}
            style={{ backgroundColor: colors.primary }}
            className="rounded-full py-4 items-center mt-4"
            activeOpacity={0.8}
          >
            <Text className="text-lg font-semibold text-background">Save & Continue</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
