const API_BASE_URL = "http://localhost:5196/api";

export interface GroupLesson {
  DersId: number;
  DersAdi: string;
  Kapasite: number;
  Antrenor: string;
  AntrenorId: number;
  Gunler: Array<{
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
    try {
      console.log("Fetching group lessons from backend...");
      const response = await fetch(`${API_BASE_URL}/admin/GrupDers/grup-ders`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      console.log("Group lessons response status:", response.status);

      if (!response.ok) {
        throw new Error(`Failed to fetch group lessons: ${response.status}`);
      }

      const data = await response.json();
      console.log("Group lessons data:", data);
      return data;
    } catch (error) {
      console.error("Error fetching group lessons:", error);
      throw error;
    }
  }

  async createGroupLesson(groupLessonData: GroupLessonDto): Promise<any> {
    try {
      console.log("Creating group lesson:", groupLessonData);
      const response = await fetch(`${API_BASE_URL}/admin/GrupDers/grup-ders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(groupLessonData),
      });

      console.log("Create group lesson response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Create group lesson error:", errorText);
        throw new Error(`Failed to create group lesson: ${response.status}`);
      }

      const data = await response.json();
      console.log("Created group lesson:", data);
      return data;
    } catch (error) {
      console.error("Error creating group lesson:", error);
      throw error;
    }
  }
}

export default new GroupLessonService();
