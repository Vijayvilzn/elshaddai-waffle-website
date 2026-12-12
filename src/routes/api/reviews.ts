import { createFileRoute } from "@tanstack/react-router";

type GoogleReview = {
  name?: string;
  reviewId?: string;
  reviewer?: { displayName?: string };
  starRating?: string;
  comment?: string;
  createTime?: string;
  updateTime?: string;
};

type GoogleReviewsResponse = {
  reviews?: GoogleReview[];
  totalSize?: number;
};

type GoogleReviewSummary = {
  averageRating?: number;
  reviewCount?: number;
};

const getEnv = (name: string) =>
  typeof process !== "undefined" ? process.env[name] : undefined;

async function getAccessToken() {
  const clientId = getEnv("GOOGLE_CLIENT_ID");
  const clientSecret = getEnv("GOOGLE_CLIENT_SECRET");
  const refreshToken = getEnv("GOOGLE_REFRESH_TOKEN");

  if (!clientId || !clientSecret || !refreshToken) return null;

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  if (!response.ok) throw new Error(`Google token request failed: ${response.status}`);
  const payload = (await response.json()) as { access_token?: string };
  if (!payload.access_token) throw new Error("Google did not return an access token");
  return payload.access_token;
}

function starRatingToNumber(value?: string) {
  const ratings: Record<string, number> = {
    ONE: 1,
    TWO: 2,
    THREE: 3,
    FOUR: 4,
    FIVE: 5,
  };
  return ratings[value ?? ""] ?? 0;
}

export const Route = createFileRoute("/api/reviews")({
  server: {
    handlers: {
      GET: async () => {
        const locationId = getEnv("GOOGLE_BUSINESS_LOCATION_ID");
        const accessToken = await getAccessToken();

        if (!locationId || !accessToken) {
          return Response.json({ configured: false, reviews: [] });
        }

        const url = new URL(
          `https://businessprofilereviews.googleapis.com/v1alpha/locations/${locationId}/reviews`,
        );
        url.searchParams.set("pageSize", "50");
        url.searchParams.set("orderBy", "rating desc");

        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (!response.ok) {
          return Response.json(
            { configured: true, reviews: [], error: "Google reviews could not be loaded" },
            { status: 502 },
          );
        }

        const payload = (await response.json()) as GoogleReviewsResponse;
        const summaryResponse = await fetch(
          `https://businessprofilereviews.googleapis.com/v1alpha/locations/${locationId}/reviewSummary`,
          { headers: { Authorization: `Bearer ${accessToken}` } },
        );
        const summary = summaryResponse.ok
          ? ((await summaryResponse.json()) as GoogleReviewSummary)
          : {};
        const reviews = (payload.reviews ?? []).map((review) => ({
          id: review.reviewId ?? review.name ?? crypto.randomUUID(),
          name: review.reviewer?.displayName ?? "Google customer",
          text: review.comment ?? "",
          rating: starRatingToNumber(review.starRating),
          publishedAt: review.updateTime ?? review.createTime ?? "",
        }));

        return Response.json(
          {
            configured: true,
            averageRating: summary.averageRating,
            totalSize: summary.reviewCount ?? payload.totalSize ?? reviews.length,
            reviews,
          },
          { headers: { "cache-control": "public, max-age=300" } },
        );
      },
    },
  },
});
