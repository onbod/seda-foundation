"use client";

import { useEffect, useId, useState } from "react";
import { CheckCircle2, Heart, MessageCircle } from "lucide-react";
import type { NewsCommentDto } from "@dbc/types";
import { api, friendlyError } from "@/lib/api";
import { formatDate } from "@/lib/format";

const VISITOR_KEY = "seda-visitor-id";
const MAX_COMMENT = 2000;

/** Anonymous id for this browser, so a visitor can like an article once. */
function visitorId(): string {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

type Load = "loading" | "ready" | "failed";

/**
 * Likes and comments for a news article. Comments are moderated: a new comment
 * is held until approved in the CMS, and only approved comments are shown.
 * `demo` (local demo articles only) keeps everything in this browser.
 */
export function ArticleEngagement({ slug, title, demo = false }: { slug: string; title: string; demo?: boolean }) {
  const [state, setState] = useState<Load>("loading");
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [liking, setLiking] = useState(false);
  const [comments, setComments] = useState<NewsCommentDto[]>([]);
  const [likeError, setLikeError] = useState<string | null>(null);

  const demoKey = `seda-demo-like:${slug}`;

  useEffect(() => {
    let cancelled = false;
    if (demo) {
      const on = (() => {
        try {
          return localStorage.getItem(demoKey) === "1";
        } catch {
          return false;
        }
      })();
      setLiked(on);
      setLikes(on ? 1 : 0);
      setState("ready");
      return;
    }
    api.news
      .engagement(slug, visitorId())
      .then((d) => {
        if (cancelled) return;
        setLikes(d.likes);
        setLiked(d.liked);
        setComments(d.comments);
        setState("ready");
      })
      .catch(() => !cancelled && setState("failed"));
    return () => {
      cancelled = true;
    };
  }, [slug, demo, demoKey]);

  async function toggleLike() {
    if (liking) return;
    const next = !liked;
    setLikeError(null);
    setLiked(next);
    setLikes((n) => Math.max(0, n + (next ? 1 : -1)));
    if (demo) {
      try {
        if (next) localStorage.setItem(demoKey, "1");
        else localStorage.removeItem(demoKey);
      } catch {}
      return;
    }
    setLiking(true);
    try {
      const res = next ? await api.news.like(slug, visitorId()) : await api.news.unlike(slug, visitorId());
      setLikes(res.likes);
      setLiked(res.liked);
    } catch (err) {
      setLiked(!next);
      setLikes((n) => Math.max(0, n + (next ? -1 : 1)));
      setLikeError(friendlyError(err, "Your like didn't go through. Please try again."));
    } finally {
      setLiking(false);
    }
  }

  const count = comments.length;

  return (
    <section id="comments" aria-labelledby="comments-heading" className="mt-12 scroll-mt-28 border-t border-stone-300 pt-8">
      {/* Like + comment count bar */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={toggleLike}
          disabled={state !== "ready"}
          aria-pressed={liked}
          aria-label={liked ? `Unlike “${title}”` : `Like “${title}”`}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 px-5 text-sm font-bold transition-colors disabled:opacity-50 ${
            liked
              ? "border-seda-deep bg-seda-deep text-white hover:bg-seda-ink"
              : "border-seda-deep/25 bg-white text-seda-deep hover:border-seda-deep dark:bg-transparent dark:text-white"
          }`}
        >
          <Heart className={`h-5 w-5 ${liked ? "fill-seda-lime text-seda-lime" : ""}`} aria-hidden="true" />
          {liked ? "Liked" : "Like"}
          <span className="tabular-nums" aria-hidden="true">· {likes}</span>
        </button>
        <span className="sr-only" aria-live="polite">
          {state === "ready" ? `${likes} ${likes === 1 ? "like" : "likes"}` : ""}
        </span>
        <a
          href="#comment-form"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-seda-deep/25 px-5 text-sm font-bold text-seda-deep hover:border-seda-deep dark:text-white"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          {count} {count === 1 ? "comment" : "comments"}
        </a>
        {likeError && (
          <p className="w-full text-sm text-red-700" role="alert">
            {likeError}
          </p>
        )}
      </div>

      <h2 id="comments-heading" className="mt-10 font-serif text-2xl font-extrabold text-seda-deep dark:text-white sm:text-3xl">
        Comments{count > 0 ? ` (${count})` : ""}
      </h2>

      {state === "failed" && (
        <p className="mt-4 text-base text-stone-700">Comments are unavailable right now. Please try again later.</p>
      )}
      {state === "ready" && count === 0 && (
        <p className="mt-4 text-base text-stone-700">No comments yet. Be the first to share your thoughts.</p>
      )}

      {count > 0 && (
        <ol className="mt-6 space-y-5">
          {comments.map((c) => (
            <li key={c.id} className="flex gap-4 rounded-2xl bg-[#F7F9F6] p-5 dark:bg-white/5">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DDF3D0] font-serif text-sm font-extrabold text-seda-deep"
                aria-hidden="true"
              >
                {initials(c.name)}
              </span>
              <div className="min-w-0">
                <p className="font-bold text-stone-900">
                  {c.name}
                  <span className="ml-2 text-sm font-normal text-stone-600">
                    <time dateTime={c.createdAt}>{formatDate(c.createdAt)}</time>
                  </span>
                </p>
                <p className="mt-1 whitespace-pre-line break-words text-base leading-relaxed text-stone-700">{c.body}</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      {state !== "failed" && <CommentForm slug={slug} demo={demo} />}
    </section>
  );
}

function CommentForm({ slug, demo }: { slug: string; demo: boolean }) {
  const id = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) return setError("Please enter your name.");
    if (body.trim().length < 2) return setError("Please write a comment.");
    if (demo) {
      setSent(true);
      return;
    }
    setSending(true);
    try {
      await api.news.comment(slug, { name: name.trim(), email: email.trim() || undefined, body: body.trim(), website });
      setSent(true);
      setName("");
      setEmail("");
      setBody("");
    } catch (err) {
      setError(friendlyError(err, "Your comment couldn't be sent. Please try again."));
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div id="comment-form" className="mt-8 flex gap-3 rounded-2xl bg-[#DDF3D0] p-5 text-seda-deep" role="status">
        <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-bold">Thank you for your comment.</p>
          <p className="mt-1 text-sm">
            {demo
              ? "This is a demo article, so comments are not saved."
              : "It will appear here once our team has approved it."}
          </p>
          <button type="button" onClick={() => setSent(false)} className="mt-2 text-sm font-bold underline underline-offset-4">
            Write another comment
          </button>
        </div>
      </div>
    );
  }

  const field =
    "mt-1.5 block w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 placeholder:text-stone-500 focus:border-seda-green focus:outline-none focus:ring-2 focus:ring-seda-green/30";

  return (
    <form id="comment-form" onSubmit={submit} noValidate className="mt-8 scroll-mt-28 rounded-2xl border border-stone-200 bg-white p-5 sm:p-7 dark:bg-transparent">
      <h3 className="font-serif text-xl font-extrabold text-seda-deep dark:text-white">Leave a comment</h3>
      <p className="mt-1 text-sm text-stone-600">
        Comments are reviewed before they appear. Your email is optional and is never shown.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="text-sm font-semibold text-stone-800">
            Name <span className="text-red-700" aria-hidden="true">*</span>
          </label>
          <input id={`${id}-name`} value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="text-sm font-semibold text-stone-800">
            Email <span className="font-normal text-stone-600">(optional)</span>
          </label>
          <input id={`${id}-email`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={320} autoComplete="email" className={field} />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor={`${id}-body`} className="text-sm font-semibold text-stone-800">
          Comment <span className="text-red-700" aria-hidden="true">*</span>
        </label>
        <textarea
          id={`${id}-body`}
          value={body}
          onChange={(e) => setBody(e.target.value.slice(0, MAX_COMMENT))}
          required
          rows={5}
          aria-describedby={`${id}-count`}
          className={`${field} resize-y`}
        />
        <p id={`${id}-count`} className="mt-1 text-right text-xs text-stone-600">
          {body.length} / {MAX_COMMENT}
        </p>
      </div>

      {/* Honeypot: hidden from people and screen readers; bots tend to fill it. */}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      {error && (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-seda-lime px-7 text-base font-bold text-seda-ink transition-colors hover:bg-[#A4F046] disabled:opacity-60"
      >
        {sending ? "Sending…" : "Post comment"}
      </button>
    </form>
  );
}
