"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import {
  galleryCategories,
  type GalleryItem,
  type GalleryCategory,
} from "@/lib/gallery-data";
import styles from "./SchoolGallery.module.css";

export default function SchoolGallery({ items }: { items: GalleryItem[] }) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory | "all">(
    "all",
  );
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const filteredItems = useMemo(() => {
    if (activeCategory === "all") return items;
    return items.filter((item) => item.category === activeCategory);
  }, [items, activeCategory]);

  const closeLightbox = useCallback(() => setSelectedIndex(null), []);

  const showPrev = useCallback(() => {
    setSelectedIndex((current) => {
      if (current === null || filteredItems.length === 0) return current;
      return current === 0 ? filteredItems.length - 1 : current - 1;
    });
  }, [filteredItems.length]);

  const showNext = useCallback(() => {
    setSelectedIndex((current) => {
      if (current === null || filteredItems.length === 0) return current;
      return current === filteredItems.length - 1 ? 0 : current + 1;
    });
  }, [filteredItems.length]);

  useEffect(() => {
    if (selectedIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowRight") showNext();
      if (event.key === "ArrowLeft") showPrev();
    };

    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedIndex, closeLightbox, showNext, showPrev]);

  const activeItem = selectedIndex !== null ? filteredItems[selectedIndex] : null;

  const countFor = (category: GalleryCategory | "all") =>
    category === "all"
      ? items.length
      : items.filter((item) => item.category === category).length;

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <div className={styles.filters} role="tablist" aria-label="Gallery categories">
          {galleryCategories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`${styles.filterBtn} ${active ? styles.filterActive : ""}`}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setSelectedIndex(null);
                }}
              >
                {cat.label}
                <span className={styles.filterCount}>{countFor(cat.id)}</span>
              </button>
            );
          })}
        </div>
        <span className={styles.countPill}>
          Showing {filteredItems.length} of {items.length} photos
        </span>
      </div>

      {filteredItems.length === 0 ? (
        <div className={styles.empty}>
          No photos in this category yet.
        </div>
      ) : (
        <div className={styles.masonry}>
          {filteredItems.map((item, index) => (
            <button
              key={item.src}
              type="button"
              className={styles.card}
              onClick={() => setSelectedIndex(index)}
              aria-label={`Open photo: ${item.title}`}
            >
              <div className={styles.imageWrap}>
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={item.width || 800}
                  height={item.height || 1000}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className={styles.img}
                  priority={index < 3}
                />
              </div>

              <div className={styles.overlay}>
                <span className={styles.badge}>
                  {item.category === "awards"
                    ? "Awards"
                    : item.category === "science"
                      ? "Science"
                      : "Campus"}
                </span>
                <div className={styles.caption}>
                  <h3 className={styles.title}>{item.title}</h3>
                  <p className={styles.desc}>{item.description}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {activeItem && selectedIndex !== null && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={closeLightbox}
        >
          <div className={styles.modalPanel} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalBadge}>
                  {activeItem.category === "awards"
                    ? "Awards & Excellence"
                    : activeItem.category === "science"
                      ? "Science & Learning"
                      : "Campus & Community"}
                </span>
                <h2 className={styles.modalTitle}>{activeItem.title}</h2>
                <p className={styles.modalDesc}>{activeItem.description}</p>
              </div>

              <button
                type="button"
                className={styles.closeBtn}
                onClick={closeLightbox}
                aria-label="Close photo viewer"
              >
                <X size={20} />
              </button>
            </div>

            <div className={styles.lightboxImageWrap}>
              <Image
                src={activeItem.src}
                alt={activeItem.alt}
                fill
                sizes="(max-width: 900px) 100vw, 900px"
                className={styles.lightboxImg}
              />
            </div>

            <div className={styles.modalFooter}>
              <span className={styles.counter}>
                {selectedIndex + 1} / {filteredItems.length}
              </span>
              <div className={styles.navButtons}>
                <button
                  type="button"
                  className={styles.navBtn}
                  onClick={showPrev}
                  aria-label="Previous photo"
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  className={styles.navBtn}
                  onClick={showNext}
                  aria-label="Next photo"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}