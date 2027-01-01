import React, { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  X,
} from "lucide-react";

const ProjectGallery = ({ images = [], title = "Project" }) => {
  const validImages = images.filter(
    (image) => typeof image === "string" && image.trim()
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState([]);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const hasMultipleImages = validImages.length > 1;
  const activeImage = validImages[activeIndex];

  useEffect(() => {
    setActiveIndex(0);
    setFailedImages([]);
    setIsLightboxOpen(false);
  }, [images]);

  useEffect(() => {
    if (!isLightboxOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsLightboxOpen(false);
      }

      if (event.key === "ArrowRight" && hasMultipleImages) {
        setActiveIndex((current) => (current + 1) % validImages.length);
      }

      if (event.key === "ArrowLeft" && hasMultipleImages) {
        setActiveIndex(
          (current) =>
            (current - 1 + validImages.length) % validImages.length
        );
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isLightboxOpen, hasMultipleImages, validImages.length]);

  const showPrevious = () => {
    setActiveIndex(
      (current) =>
        (current - 1 + validImages.length) % validImages.length
    );
  };

  const showNext = () => {
    setActiveIndex((current) => (current + 1) % validImages.length);
  };

  const markImageAsFailed = (image) => {
    setFailedImages((current) =>
      current.includes(image) ? current : [...current, image]
    );
  };

  if (validImages.length === 0) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-gray-400">
        No project images available.
      </div>
    );
  }

  const imageHasFailed = failedImages.includes(activeImage);

  return (
    <>
      <div className="space-y-4">
        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] shadow-2xl">
          {imageHasFailed ? (
            <div className="flex aspect-video items-center justify-center text-gray-400">
              Image unavailable.
            </div>
          ) : (
            <img
              key={activeImage}
              src={activeImage}
              alt={`${title} screenshot ${activeIndex + 1}`}
              className="max-h-[620px] w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
              onError={() => markImageAsFailed(activeImage)}
            />
          )}

          {!imageHasFailed && (
            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              aria-label="View image fullscreen"
              className="absolute right-4 top-4 rounded-lg border border-white/20 bg-black/60 p-2 text-white opacity-0 transition-opacity hover:bg-black/80 focus:opacity-100 group-hover:opacity-100"
            >
              <Expand className="h-5 w-5" />
            </button>
          )}

          {hasMultipleImages && (
            <>
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/60 p-2 text-white transition-colors hover:bg-black/80"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={showNext}
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/60 p-2 text-white transition-colors hover:bg-black/80"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {hasMultipleImages && (
            <div className="absolute bottom-3 right-3 rounded-lg bg-black/70 px-3 py-1 text-xs text-white">
              {activeIndex + 1} / {validImages.length}
            </div>
          )}
        </div>

        {hasMultipleImages && (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {validImages.map((image, index) => {
              const hasFailed = failedImages.includes(image);

              return (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show screenshot ${index + 1}`}
                  aria-pressed={activeIndex === index}
                  className={`relative overflow-hidden rounded-lg border-2 bg-white/[0.03] transition-all ${
                    activeIndex === index
                      ? "border-purple-400 opacity-100"
                      : "border-white/10 opacity-60 hover:border-white/40 hover:opacity-100"
                  }`}
                >
                  {hasFailed ? (
                    <div className="flex aspect-video items-center justify-center text-xs text-gray-500">
                      Unavailable
                    </div>
                  ) : (
                    <img
                      src={image}
                      alt={`${title} thumbnail ${index + 1}`}
                      loading="lazy"
                      className="aspect-video w-full object-cover"
                      onError={() => markImageAsFailed(image)}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {isLightboxOpen && !imageHasFailed && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} image viewer`}
          onClick={() => setIsLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Close image viewer"
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>

          {hasMultipleImages && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showPrevious();
                }}
                aria-label="Previous image"
                className="absolute left-3 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:left-6"
              >
                <ChevronLeft className="h-7 w-7" />
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showNext();
                }}
                aria-label="Next image"
                className="absolute right-3 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:right-6"
              >
                <ChevronRight className="h-7 w-7" />
              </button>
            </>
          )}

          <img
            src={activeImage}
            alt={`${title} screenshot ${activeIndex + 1}`}
            className="max-h-[90vh] max-w-full rounded-lg object-contain"
            onClick={(event) => event.stopPropagation()}
          />

          {hasMultipleImages && (
            <div className="absolute bottom-5 rounded-lg bg-white/10 px-4 py-2 text-sm text-white">
              {activeIndex + 1} / {validImages.length}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default ProjectGallery;
