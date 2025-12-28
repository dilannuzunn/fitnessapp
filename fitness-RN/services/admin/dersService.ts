import { apiClient } from "@/services/apiClient";

// Frontend format için GroupClass interface
export interface GroupClass {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  time: string;
  days: string[];
  capacity: number;
  currentCapacity: number;
  instructor: string;
  status: "Düzenle";
  trainerId?: number;
}

export interface GroupLesson {
  GrupDersId: number;
  DersIsmi?: string;
  Tarih: string;
  MaxKatilimci: number;
  Aciklama?: string;
  AntrenorId?: number;
  KatilimciSayisi: number;
  DersGunleri?: Array<{
    Gun: string;
    BaslangicSaati: string;
    BitisSaati: string;
  }>;
}

export interface GroupLessonDto {
  Tarih: string;
  DersIsmi?: string;
  MaxKatilimci: number;
  Aciklama?: string;
  Gunler: Array<{
    Gun: string;
    BaslangicSaati: string;
    BitisSaati: string;
  }>;
  AntrenorId: number;
}

class GroupLessonService {
  async getAllGroupLessons(): Promise<GroupLesson[]> {
    console.log("Fetching group lessons from backend...");
    const data = await apiClient.get<GroupLesson[]>(
      "/admin/GrupDers/grup-ders"
    );
    console.log("Group lessons data:", data);
    return data;
  }

  async createGroupLesson(groupLessonData: GroupLessonDto): Promise<any> {
    console.log("Creating group lesson:", groupLessonData);
    // Doğru endpoint: /admin/GrupDers (çift /api olmaması için)
    const data = await apiClient.post("/admin/GrupDers", groupLessonData);
    console.log("Created group lesson:", data);
    return data;
  }

  async getGroupLessonById(id: number): Promise<GroupLesson> {
    console.log("Fetching group lesson by id:", id);
    const data = await apiClient.get<GroupLesson>(`/admin/GrupDers/${id}`);
    console.log("Group lesson data:", data);
    return data;
  }

  async updateGroupLesson(
    id: number,
    groupLessonData: GroupLessonDto
  ): Promise<any> {
    console.log("Updating group lesson:", id, groupLessonData);
    const data = await apiClient.put(
      `/admin/GrupDers/grup-ders/${id}`,
      groupLessonData
    );
    console.log("Updated group lesson:", data);
    return data;
  }

  async deleteGroupLesson(id: number): Promise<void> {
    console.log("Deleting group lesson:", id);
    await apiClient.delete(`/admin/GrupDers/grup-ders/${id}`);
    console.log("Deleted group lesson successfully");
  }
}

// Backend'den gelen GroupLesson'ı frontend formatına dönüştür
export const mapGroupLessonToFrontend = (lesson: GroupLesson): GroupClass => {
  const firstTime =
    lesson.DersGunleri && lesson.DersGunleri.length > 0
      ? lesson.DersGunleri[0]
      : null;
  // Saat formatını (HH:mm:ss -> HH:mm) düzelt
  const formatTime = (timeStr: string | undefined) => {
    if (!timeStr) return "00:00";
    // Eğer "10:30:00" gibiyse ilk 5 karakteri al ("10:30")
    return timeStr.length >= 5 ? timeStr.substring(0, 5) : timeStr;
  };
  const startTime = formatTime(firstTime?.BaslangicSaati);
  const endTime = formatTime(firstTime?.BitisSaati);
  return {
    id: lesson.GrupDersId,
    name: lesson.DersIsmi || lesson.Aciklama || "İsimsiz Ders",
    startTime,
    endTime,
    time: `${startTime} - ${endTime}`,
    days: lesson.DersGunleri ? lesson.DersGunleri.map((g) => g.Gun) : [],
    capacity: lesson.MaxKatilimci || 0,
    currentCapacity: lesson.KatilimciSayisi || 0,
    instructor: "Antrenör", // Bu bilgi backend'den gelmiyor, trainer store'dan alınabilir
    trainerId: lesson.AntrenorId || 0,
    status: "Düzenle" as const,
  };
};

// Frontend'den gelen GroupClass'ı backend formatına dönüştür
export const mapGroupClassToBackend = (classData: any): GroupLessonDto => {
  // startTime ve endTime direkt olarak geliyorsa kullan, yoksa time'dan parse et
  let startTime = classData.startTime || "00:00";
  let endTime = classData.endTime || "00:00";

  if (!startTime || !endTime) {
    const timeParts = (classData.time || "").includes("-")
      ? classData.time.split("-")
      : classData.time.split(" - ");
    startTime = timeParts[0]?.trim() || "00:00";
    endTime = timeParts[1]?.trim() || "00:00";
  }

  // TimeSpan formatına çevir (HH:mm -> HH:mm:ss formatında string)
  const parseTimeToTimeSpan = (timeStr: string): string => {
    const parts = timeStr.split(":");
    const hours = parseInt(parts[0] || "0", 10);
    const minutes = parseInt(parts[1] || "0", 10);
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:00`;
  };

  return {
    Tarih: classData.Tarih || new Date().toISOString(),
    DersIsmi: classData.DersIsmi || classData.name,
    MaxKatilimci: classData.MaxKatilimci || classData.capacity || 0,
    Aciklama: classData.Aciklama || "",
    Gunler: (classData.Gunler || classData.days || []).map((gun: string) => ({
      Gun: gun,
      BaslangicSaati: parseTimeToTimeSpan(startTime),
      BitisSaati: parseTimeToTimeSpan(endTime),
    })),
    AntrenorId: classData.AntrenorId || classData.trainerId || 0,
  };
};

export default new GroupLessonService();
