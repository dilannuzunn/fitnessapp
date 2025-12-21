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
  DersIsmi: string;
  Tarih: string;
  Saat: string;
  MaxKatilimci: number;
  Aciklama?: string;
  DersGunleri: Array<{
    Id: number;
    Gun: string;
    BaslangicSaati: string;
    BitisSaati: string;
  }>;
}

export interface GroupLessonDto {
  DersAdi: string;
  BaslangicSaati: string;
  BitisSaati: string;
  AntrenorId: number;
  Gunler: string[];
  Kapasite: number;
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
    const data = await apiClient.post(
      "/admin/GrupDers/grup-ders",
      groupLessonData
    );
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
  const startTime = firstTime
    ? firstTime.BaslangicSaati.substring(0, 5)
    : "00:00";
  const endTime = firstTime ? firstTime.BitisSaati.substring(0, 5) : "00:00";

  return {
    id: lesson.GrupDersId,
    name: lesson.DersIsmi || lesson.Aciklama || "İsimsiz Ders",
    startTime,
    endTime,
    time: `${startTime} - ${endTime}`,
    days: lesson.DersGunleri ? lesson.DersGunleri.map((g) => g.Gun) : [],
    capacity: lesson.MaxKatilimci || 0,
    currentCapacity: Math.floor(Math.random() * (lesson.MaxKatilimci || 10)),
    instructor: "Antrenör",
    trainerId: 0,
    status: "Düzenle" as const,
  };
};

// Frontend'den gelen GroupClass'ı backend formatına dönüştür
export const mapGroupClassToBackend = (classData: any): GroupLessonDto => {
  const timeParts = classData.time.includes("-")
    ? classData.time.split("-")
    : classData.time.split(" - ");

  const startTime = timeParts[0]?.trim() || "00:00";
  const endTime = timeParts[1]?.trim() || "00:00";

  return {
    DersAdi: classData.name,
    BaslangicSaati: startTime,
    BitisSaati: endTime,
    AntrenorId: classData.trainerId || 0,
    Gunler: classData.days || [],
    Kapasite: classData.capacity || 0,
  };
};

export default new GroupLessonService();
