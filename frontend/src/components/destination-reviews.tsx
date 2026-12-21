"use client";

import React, { useEffect, useState } from "react";
import { MessageSquare, Send, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/components/auth-provider";
import {
  addDestinationReview,
  getReviewsBySlug,
  getReviewStats,
  REVIEWS_EVENT,
  type DestinationReview,
  type ReviewStats,
} from "@/lib/reviews";
import { cn, formatDateId } from "@/lib/utils";

const RATING_LABELS: Record<number, string> = {
  1: "Sangat Kurang",
  2: "Kurang",
  3: "Cukup Baik",
  4: "Bagus",
  5: "Sangat Bagus",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "W";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function DestinationReviews({
  slug,
  destinationName,
}: {
  slug: string;
  destinationName: string;
}) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<DestinationReview[]>([]);
  const [stats, setStats] = useState<ReviewStats>(() => getReviewStats(slug));

  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [authorName, setAuthorName] = useState<string>("");
  const [comment, setComment] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.fullName && !authorName) {
      setAuthorName(user.fullName);
    }
  }, [user, authorName]);

  useEffect(() => {
    const sync = () => {
      setReviews(getReviewsBySlug(slug));
      setStats(getReviewStats(slug));
    };
    sync();
    window.addEventListener(REVIEWS_EVENT, sync);
    return () => window.removeEventListener(REVIEWS_EVENT, sync);
  }, [slug]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim()) {
      toast.error("Silakan isi nama Anda terlebih dahulu.");
      return;
    }
    if (!comment.trim() || comment.trim().length < 5) {
      toast.error("Tulis komentar minimal 5 karakter.");
      return;
    }

    setSubmitting(true);
    try {
      addDestinationReview({
        slug,
        authorName: authorName.trim(),
        rating,
        comment: comment.trim(),
      });
      setComment("");
      setRating(5);
      toast.success("Terima kasih! Ulasan Anda berhasil ditambahkan.");
    } finally {
      setSubmitting(false);
    }
  };

  const activeStar = hoverRating || rating;

  return (
    <section
      id="ulasan-destinasi"
      className="space-y-6 rounded-2xl border border-[#E7E5E0] bg-white p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2EFE9] pb-4">
        <div>
          <h2 className="font-serif text-2xl font-medium tracking-tight text-[#1C1917]">
            Penilaian &amp; Ulasan Pengunjung
          </h2>
          <p className="mt-1 text-sm text-[#6B655E]">
            Bagikan pengalaman kunjungan Anda di {destinationName}.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFBEB] px-3 py-1.5 text-sm font-semibold text-[#B45309]">
          <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" strokeWidth={1.6} />
          <span className="tabular-nums">
            {stats.count > 0 ? stats.average.toFixed(1).replace(".", ",") : "0,0"}
          </span>
          <span className="text-xs font-normal text-[#92400E]">
            ({stats.count} ulasan)
          </span>
        </span>
      </div>

      {/* Ringkasan distribusi bintang */}
      <div className="grid gap-6 rounded-xl border border-[#F2EFE9] bg-[#FAF9F6] p-5 sm:grid-cols-12 sm:items-center">
        <div className="text-center sm:col-span-4 sm:border-r sm:border-[#E7E5E0] sm:pr-5">
          <p className="font-serif text-5xl font-medium tabular-nums text-[#1C1917]">
            {stats.count > 0 ? stats.average.toFixed(1).replace(".", ",") : "-"}
          </p>
          <div className="mt-2 flex items-center justify-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={cn(
                  "h-4 w-4",
                  s <= Math.round(stats.average)
                    ? "fill-[#F59E0B] text-[#F59E0B]"
                    : "text-[#D6D3CD]"
                )}
                strokeWidth={1.6}
              />
            ))}
          </div>
          <p className="mt-1.5 text-xs text-[#6B655E]">
            Berdasarkan {stats.count} penilaian wisatawan
          </p>
        </div>

        <div className="space-y-1.5 sm:col-span-8">
          {([5, 4, 3, 2, 1] as const).map((star) => {
            const count = stats.distribution[star] ?? 0;
            const pct = stats.count > 0 ? Math.round((count / stats.count) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-3 text-xs">
                <span className="flex w-10 items-center justify-end gap-1 font-medium tabular-nums text-[#57524C]">
                  {star}
                  <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E7E5E0]">
                  <div
                    className="h-full rounded-full bg-[#F59E0B] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 text-right tabular-nums text-[#6B655E]">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Formulir tambah penilaian & komentar */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-[#E7E5E0] bg-[#FAF9F6]/60 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[#1C1917]">
            Tulis Penilaian Anda
          </p>
          <span className="text-xs font-medium text-primary">
            {RATING_LABELS[activeStar]} ({activeStar}/5)
          </span>
        </div>

        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Pilih jumlah bintang">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={rating === star}
              aria-label={`Beri ${star} bintang (${RATING_LABELS[star]})`}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star)}
              className="rounded-lg p-1.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer"
            >
              <Star
                className={cn(
                  "h-7 w-7 transition-colors",
                  star <= activeStar
                    ? "fill-[#F59E0B] text-[#F59E0B]"
                    : "text-[#D6D3CD] hover:text-[#F59E0B]/60"
                )}
                strokeWidth={1.6}
              />
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="review-name" className="text-xs font-semibold text-[#44403C]">
              Nama Pengunjung
            </Label>
            <Input
              id="review-name"
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Masukkan nama Anda"
              className="h-10 bg-white"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="review-comment" className="text-xs font-semibold text-[#44403C]">
            Komentar
          </Label>
          <textarea
            id="review-comment"
            required
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={`Ceritakan kesan atau tips berkunjung ke ${destinationName}...`}
            className="w-full rounded-lg border border-[#E7E5E0] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#9C948B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={submitting} className="rounded-full px-5">
            <Send className="h-3.5 w-3.5" strokeWidth={1.8} />
            {submitting ? "Mengirim..." : "Kirim Ulasan"}
          </Button>
        </div>
      </form>

      {/* Daftar ulasan */}
      <div className="space-y-3">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6B655E]">
          <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.8} />
          Daftar Komentar ({reviews.length})
        </p>

        {reviews.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#E7E5E0] py-8 text-center text-sm text-[#6B655E]">
            Belum ada ulasan untuk destinasi ini. Jadilah yang pertama memberi penilaian!
          </p>
        ) : (
          <ul className="space-y-3">
            {reviews.map((rev) => (
              <li
                key={rev.id}
                className="rounded-xl border border-[#E7E5E0] bg-white p-4 transition-colors hover:border-[#D6D3CD]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary">
                      {getInitials(rev.authorName)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#1C1917]">
                        {rev.authorName}
                      </p>
                      <p className="text-[11px] text-[#9C948B]">
                        {formatDateId(rev.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5" aria-label={`Penilaian ${rev.rating} dari 5 bintang`}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={cn(
                          "h-3.5 w-3.5",
                          s <= rev.rating
                            ? "fill-[#F59E0B] text-[#F59E0B]"
                            : "text-[#E7E5E0]"
                        )}
                        strokeWidth={1.6}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#44403C]">
                  {rev.comment}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
