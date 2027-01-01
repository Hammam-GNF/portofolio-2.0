import { supabase } from "@/supabase";
import { storageService } from "@/services";
import { STORAGE_KEYS } from "@/constants";

const CACHE_KEY = STORAGE_KEYS.PROJECTS;
const FEATURED_PROJECT_ID = 5;

/**
 * Normalize project images.
 *
 * Supports:
 * - Legacy single image URL
 * - JSON array stored as a string
 * - Already parsed array
 *
 * The first image remains the project cover.
 */
const normalizeProjectImages = (imageData) => {
  if (Array.isArray(imageData)) {
    return imageData.filter(
      (image) => typeof image === "string" && image.trim()
    );
  }

  if (typeof imageData !== "string" || !imageData.trim()) {
    return [];
  }

  const value = imageData.trim();

  try {
    const parsed = JSON.parse(value);

    if (Array.isArray(parsed)) {
      return parsed.filter(
        (image) => typeof image === "string" && image.trim()
      );
    }
  } catch {
    // Keep backward compatibility with a single image URL.
  }

  return [value];
};

class ProjectService {
  async getAll() {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      throw error;
    }

    const projects = [...(data || [])]
      .map((project) => {
        const images = normalizeProjectImages(project.Img);

        return {
          ...project,
          Images: images,
          Img: images[0] || "",
        };
      })
      .sort((a, b) => {
        if (a.id === FEATURED_PROJECT_ID) return -1;
        if (b.id === FEATURED_PROJECT_ID) return 1;

        return a.id - b.id;
      });

    storageService.set(CACHE_KEY, projects);

    return projects;
  }

  async refresh() {
    return this.getAll();
  }

  getCached() {
    const projects = storageService.get(CACHE_KEY, []);

    return (Array.isArray(projects) ? projects : []).map((project) => {
      const images = normalizeProjectImages(
        project.Images?.length ? project.Images : project.Img
      );

      return {
        ...project,
        Images: images,
        Img: images[0] || "",
      };
    });
  }

  getById(id) {
    const projects = this.getCached();

    const project = projects.find(
      (item) => String(item.id) === String(id)
    );

    if (!project) {
      return null;
    }

    return {
      ...project,
      Images: project.Images || [],
      Features: project.Features || [],
      TechStack: project.TechStack || [],
      Github: project.Github || "https://github.com/Hammam-GNF",
    };
  }
}

export default new ProjectService();
