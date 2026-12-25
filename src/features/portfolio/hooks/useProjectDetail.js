import { useEffect, useState, useCallback } from "react";
import Swal from "sweetalert2";
import { projectService } from "../services";
import { TECH_ICONS } from "@/constants";

const useProjectDetail = (id) => {
  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  useEffect(() => {
    let isActive = true;

    window.scrollTo(0, 0);

    setProject(null);
    setError(null);
    setIsLoading(true);
    setIsImageLoaded(false);

    const fetchProject = async () => {
      try {
        let selectedProject = projectService.getById(id);

        if (!selectedProject) {
          await projectService.getAll();
          selectedProject = projectService.getById(id);
        }

        if (!isActive) return;

        if (!selectedProject) {
          setError("Project not found.");
          return;
        }

        setProject(selectedProject);
      } catch (err) {
        if (!isActive) return;

        console.error("Failed to load project:", err);
        setError("Failed to load project. Please try again.");
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    fetchProject();

    return () => {
      isActive = false;
    };
  }, [id]);

  const handleGithubClick = useCallback((githubLink) => {
    if (githubLink === "Private") {
      Swal.fire({
        icon: "info",
        title: "Source Code Private",
        text: "Maaf, source code untuk proyek ini bersifat privat.",
        confirmButtonText: "Mengerti",
        confirmButtonColor: "#3085d6",
        background: "#030014",
        color: "#ffffff",
      });

      return false;
    }

    return true;
  }, []);

  return {
    project,
    isLoading,
    error,
    isImageLoaded,
    setIsImageLoaded,
    handleGithubClick,
    TECH_ICONS,
  };
};

export default useProjectDetail;
