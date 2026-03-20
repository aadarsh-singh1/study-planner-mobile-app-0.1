import { ScrollView, Text, View, TouchableOpacity, TextInput } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useStudy } from "@/lib/study-context";
import { StudentProfile, GradeLevel } from "@/lib/types";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

const GRADE_LEVELS: Array<{ value: GradeLevel; label: string; description: string }> = [
  { value: "elementary", label: "Elementary", description: "Grades K-5" },
  { value: "middle", label: "Middle School", description: "Grades 6-8" },
  { value: "high", label: "High School", description: "Grades 9-12" },
  { value: "college", label: "College", description: "University" },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const colors = useColors();
  const { setProfile } = useStudy();

  const [step, setStep] = useState<"welcome" | "grade" | "name">("welcome");
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel | null>(null);
  const [studentName, setStudentName] = useState("");

  const handleGradeSelect = (grade: GradeLevel) => {
    setSelectedGrade(grade);
  };

  const handleContinue = async () => {
    if (step === "welcome") {
      setStep("grade");
    } else if (step === "grade" && selectedGrade) {
      setStep("name");
    } else if (step === "name") {
      // Create profile and move to school hours setup
      const profile: StudentProfile = {
        id: `student-${Date.now()}`,
        name: studentName || "Student",
        gradeLevel: selectedGrade!,
        schoolStartTime: "08:00",
        schoolEndTime: "15:00",
        weekendDays: [0, 6], // Sunday and Saturday
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      await setProfile(profile);
      router.replace("/school-hours-setup");
    }
  };

  return (
    <ScreenContainer containerClassName="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 justify-center px-6 py-8">
          {step === "welcome" && (
            <View className="gap-6">
              <View className="items-center gap-4">
                <Text className="text-5xl font-bold text-primary">📚</Text>
                <Text className="text-3xl font-bold text-foreground text-center">Study Planner</Text>
                <Text className="text-base text-muted text-center leading-relaxed">
                  Create personalized study schedules that fit your grade level and school hours.
                </Text>
              </View>

              <View className="gap-4 mt-8">
                <View className="bg-surface rounded-2xl p-4 gap-3">
                  <View className="flex-row gap-3">
                    <Text className="text-2xl">✓</Text>
                    <Text className="flex-1 text-sm text-foreground">
                      Personalized study plans based on your grade
                    </Text>
                  </View>
                  <View className="flex-row gap-3">
                    <Text className="text-2xl">⏰</Text>
                    <Text className="flex-1 text-sm text-foreground">
                      Automatic school hours exclusion
                    </Text>
                  </View>
                  <View className="flex-row gap-3">
                    <Text className="text-2xl">📅</Text>
                    <Text className="flex-1 text-sm text-foreground">
                      Weekly study schedule generation
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {step === "grade" && (
            <View className="gap-6">
              <View className="items-center gap-2">
                <Text className="text-3xl font-bold text-foreground">What's your grade level?</Text>
                <Text className="text-sm text-muted">This helps us recommend study times</Text>
              </View>

              <View className="gap-3 mt-4">
                {GRADE_LEVELS.map((grade) => (
                  <TouchableOpacity
                    key={grade.value}
                    onPress={() => handleGradeSelect(grade.value)}
                    style={{
                      backgroundColor:
                        selectedGrade === grade.value ? colors.primary : colors.surface,
                      borderColor: selectedGrade === grade.value ? colors.primary : colors.border,
                      borderWidth: 2,
                    }}
                    className="rounded-xl p-4"
                    activeOpacity={0.7}
                  >
                    <Text
                      className={cn(
                        "text-lg font-semibold",
                        selectedGrade === grade.value ? "text-background" : "text-foreground"
                      )}
                    >
                      {grade.label}
                    </Text>
                    <Text
                      className={cn(
                        "text-sm mt-1",
                        selectedGrade === grade.value ? "text-background opacity-90" : "text-muted"
                      )}
                    >
                      {grade.description}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {step === "name" && (
            <View className="gap-6">
              <View className="items-center gap-2">
                <Text className="text-3xl font-bold text-foreground">What's your name?</Text>
                <Text className="text-sm text-muted">We'll use this to personalize your experience</Text>
              </View>

              <View className="mt-4 gap-4">
                <TextInput
                  placeholder="Enter your name"
                  value={studentName}
                  onChangeText={setStudentName}
                  placeholderTextColor={colors.muted}
                  style={{
                    backgroundColor: colors.surface,
                    color: colors.foreground,
                    borderColor: colors.border,
                    borderWidth: 1,
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    fontSize: 16,
                  }}
                />
              </View>
            </View>
          )}

          <View className="gap-3 mt-12">
            <TouchableOpacity
              onPress={handleContinue}
              disabled={step === "grade" && !selectedGrade}
              style={{
                backgroundColor:
                  step === "grade" && !selectedGrade ? colors.muted : colors.primary,
                opacity: step === "grade" && !selectedGrade ? 0.5 : 1,
              }}
              className="rounded-full py-4 items-center"
              activeOpacity={0.8}
            >
              <Text className="text-lg font-semibold text-background">
                {step === "name" ? "Get Started" : "Continue"}
              </Text>
            </TouchableOpacity>

            {step !== "welcome" && (
              <TouchableOpacity
                onPress={() => {
                  if (step === "grade") setStep("welcome");
                  else if (step === "name") setStep("grade");
                }}
                className="rounded-full py-3 items-center"
                activeOpacity={0.7}
              >
                <Text className="text-base font-semibold text-primary">Back</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
