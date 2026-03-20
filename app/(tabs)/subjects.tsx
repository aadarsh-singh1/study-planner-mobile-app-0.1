import { ScrollView, Text, View, TouchableOpacity, FlatList, TextInput, Modal } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useStudy } from "@/lib/study-context";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useColors } from "@/hooks/use-colors";
import { Subject, SUBJECT_COLORS } from "@/lib/types";
import { calculateWeeklyHours } from "@/lib/study-utils";

export default function SubjectsScreen() {
  const router = useRouter();
  const colors = useColors();
  const { subjects, addSubject, deleteSubject, generateSchedule } = useStudy();

  const [showModal, setShowModal] = useState(false);
  const [subjectName, setSubjectName] = useState("");
  const [duration, setDuration] = useState(60);
  const [frequency, setFrequency] = useState<"daily" | "3x/week" | "2x/week" | "weekly">(
    "3x/week"
  );
  const [selectedColor, setSelectedColor] = useState<string>(SUBJECT_COLORS.math);

  const DURATIONS = [30, 60, 90, 120];
  const FREQUENCIES: Array<{ value: typeof frequency; label: string }> = [
    { value: "daily", label: "Daily" },
    { value: "3x/week", label: "3x/week" },
    { value: "2x/week", label: "2x/week" },
    { value: "weekly", label: "Weekly" },
  ];

  const COLOR_OPTIONS = Object.values(SUBJECT_COLORS);

  const handleAddSubject = async () => {
    if (!subjectName.trim()) return;

    const newSubject: Subject = {
      id: `subject-${Date.now()}`,
      name: subjectName,
      color: selectedColor,
      studyDuration: duration,
      frequency,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await addSubject(newSubject);
    await generateSchedule();

    setSubjectName("");
    setDuration(60);
    setFrequency("3x/week");
    setSelectedColor(SUBJECT_COLORS.math);
    setShowModal(false);
  };

  const handleDeleteSubject = async (subjectId: string) => {
    await deleteSubject(subjectId);
    await generateSchedule();
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="px-6 py-6 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Subjects</Text>
            <Text className="text-sm text-muted">Manage your study subjects</Text>
          </View>

          {/* Subjects List */}
          {subjects.length > 0 ? (
            <View className="gap-3">
              {subjects.map((subject) => (
                <View
                  key={subject.id}
                  style={{ borderLeftColor: subject.color, borderLeftWidth: 4 }}
                  className="bg-surface rounded-lg p-4 gap-3"
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1 gap-1">
                      <Text className="text-lg font-semibold text-foreground">
                        {subject.name}
                      </Text>
                      <Text className="text-sm text-muted">
                        {subject.studyDuration} min • {subject.frequency}
                      </Text>
                    </View>
                    <View
                      style={{ backgroundColor: subject.color }}
                      className="rounded-full w-10 h-10 items-center justify-center"
                    >
                      <Text className="text-white font-bold text-xs text-center">
                        {calculateWeeklyHours(subject).toFixed(1)}h
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row gap-2 pt-2 border-t border-border">
                    <TouchableOpacity
                      onPress={() => handleDeleteSubject(subject.id)}
                      className="flex-1 rounded-lg py-2 items-center bg-error opacity-20"
                      activeOpacity={0.7}
                    >
                      <Text className="text-sm font-medium text-error">Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View className="bg-surface rounded-lg p-8 items-center gap-3 mt-8">
              <Text className="text-4xl">📖</Text>
              <Text className="text-base font-medium text-foreground">No subjects yet</Text>
              <Text className="text-sm text-muted text-center">
                Add your first subject to get started with your study plan
              </Text>
            </View>
          )}

          {/* Add Subject Button */}
          <TouchableOpacity
            onPress={() => setShowModal(true)}
            style={{ backgroundColor: colors.primary }}
            className="rounded-full py-4 items-center mt-4"
            activeOpacity={0.8}
          >
            <Text className="text-lg font-semibold text-background">+ Add Subject</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Add Subject Modal */}
      <Modal
        visible={showModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-background rounded-t-3xl p-6 gap-6 pb-12">
            {/* Header */}
            <View className="gap-2">
              <Text className="text-2xl font-bold text-foreground">Add Subject</Text>
              <Text className="text-sm text-muted">Create a new study subject</Text>
            </View>

            {/* Subject Name */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Subject Name</Text>
              <TextInput
                placeholder="e.g., Mathematics, Science"
                value={subjectName}
                onChangeText={setSubjectName}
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

            {/* Duration */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Study Duration: {duration} min
              </Text>
              <View className="flex-row gap-2">
                {DURATIONS.map((d) => (
                  <TouchableOpacity
                    key={d}
                    onPress={() => setDuration(d)}
                    style={{
                      backgroundColor: duration === d ? colors.primary : colors.surface,
                      borderColor: colors.border,
                      borderWidth: 1,
                    }}
                    className="flex-1 rounded-lg py-3 items-center"
                    activeOpacity={0.7}
                  >
                    <Text
                      className={`font-semibold ${
                        duration === d ? "text-background" : "text-foreground"
                      }`}
                    >
                      {d}m
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Frequency */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Frequency</Text>
              <View className="gap-2">
                {FREQUENCIES.map((f) => (
                  <TouchableOpacity
                    key={f.value}
                    onPress={() => setFrequency(f.value)}
                    style={{
                      backgroundColor:
                        frequency === f.value ? colors.primary : colors.surface,
                      borderColor: colors.border,
                      borderWidth: 1,
                    }}
                    className="rounded-lg py-3 px-4 flex-row items-center justify-between"
                    activeOpacity={0.7}
                  >
                    <Text
                      className={`font-medium ${
                        frequency === f.value ? "text-background" : "text-foreground"
                      }`}
                    >
                      {f.label}
                    </Text>
                    {frequency === f.value && (
                      <Text className="text-lg text-background">✓</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Color Selection */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Color</Text>
              <View className="flex-row gap-3 flex-wrap">
                {COLOR_OPTIONS.map((color) => (
                  <TouchableOpacity
                    key={color}
                    onPress={() => setSelectedColor(color)}
                    style={{
                      backgroundColor: color,
                      borderColor: selectedColor === color ? colors.foreground : "transparent",
                      borderWidth: selectedColor === color ? 3 : 0,
                    }}
                    className="w-12 h-12 rounded-full"
                    activeOpacity={0.7}
                  />
                ))}
              </View>
            </View>

            {/* Action Buttons */}
            <View className="gap-3 mt-4">
              <TouchableOpacity
                onPress={handleAddSubject}
                disabled={!subjectName.trim()}
                style={{
                  backgroundColor: subjectName.trim() ? colors.primary : colors.muted,
                }}
                className="rounded-full py-4 items-center"
                activeOpacity={0.8}
              >
                <Text className="text-lg font-semibold text-background">Add Subject</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setShowModal(false)}
                className="rounded-full py-3 items-center"
                activeOpacity={0.7}
              >
                <Text className="text-base font-semibold text-primary">Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
