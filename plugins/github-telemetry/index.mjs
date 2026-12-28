// GitHub GraphQL query & data normalization into SVG-ready telemetry

import { PROFILE_CONFIG } from './config.mjs';
import { resolveLanguageColor } from '../quantum-theme/index.mjs';

export const TELEMETRY_GRAPHQL_QUERY = `
query($login: String!) {
  user(login: $login) {
    login
    contributionsCollection {
      totalCommitContributions
      restrictedContributionsCount
      totalPullRequestContributions
      totalPullRequestReviewContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            contributionCount
            date
            weekday
          }
        }
      }
    }
    pullRequests(states: MERGED) {
      totalCount
    }
    repositories(
      first: 60
      ownerAffiliations: [OWNER, COLLABORATOR, ORGANIZATION_MEMBER]
      isFork: false
      orderBy: { field: PUSHED_AT, direction: DESC }
    ) {
      nodes {
        isPrivate
        pushedAt
        owner {
          login
        }
        languages(first: 8, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node {
              name
            }
          }
        }
        defaultBranchRef {
          target {
            ... on Commit {
              history(first: 18) {
                nodes {
                  committedDate
                  author {
                    user {
                      login
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}
`;

export const CALENDAR_ONLY_GRAPHQL_QUERY = `
query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            contributionCount
            date
            weekday
          }
        }
      }
    }
  }
}
`;

export const fetchGitHubGraphQL = async ({ login, token, publicToken }) => {
  const runQuery = async (query, authToken) => {
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'application/json',
        'User-Agent': 'dieguezz-profile-telemetry-generator',
      },
      body: JSON.stringify({
        query,
        variables: { login },
      }),
    });

    if (!response.ok) {
      throw new Error(`GitHub GraphQL HTTP ${response.status}: ${await response.text()}`);
    }

    return response.json();
  };

  const payload = await runQuery(TELEMETRY_GRAPHQL_QUERY, token);
  if (!payload.data?.user) {
    const errMsg = payload.errors?.map((e) => e.message).join('; ') || 'Missing user data';
    throw new Error(`GitHub GraphQL error: ${errMsg}`);
  }

  // Fine-grained PATs (github_pat_*) scope contributionCalendar to one owner; merge public profile calendar if higher
  const isFineGrained = token.startsWith('github_pat_');
  if (isFineGrained && publicToken && publicToken !== token) {
    try {
      const pubPayload = await runQuery(CALENDAR_ONLY_GRAPHQL_QUERY, publicToken);
      const pubCal = pubPayload?.data?.user?.contributionsCollection?.contributionCalendar;
      const priCal = payload.data.user.contributionsCollection.contributionCalendar;
      if (pubCal && pubCal.totalContributions > priCal.totalContributions) {
        payload.data.user.contributionsCollection.contributionCalendar = pubCal;
      }
    } catch {
      // Keep primary calendar if secondary calendar query fails
    }
  }

  payload.data._isFineGrainedToken = isFineGrained;
  return payload.data;
};

const WEEKDAY_NAMES_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const formatBytesCompact = (bytes) => {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  if (bytes >= 1_000) return `${Math.round(bytes / 1_000)} KB`;
  return `${bytes} B`;
};

const getLocalHour = (isoDate, timeZone) => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: 'numeric',
    hour12: false,
  }).formatToParts(new Date(isoDate));
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '0';
  return Number.parseInt(hourStr, 10) % 24;
};

export const normalizeGitHubTelemetry = (rawData, config = PROFILE_CONFIG) => {
  const user = rawData?.user;
  if (!user) {
    throw new Error('Missing user node in GraphQL payload');
  }

  const loginLower = config.username.toLowerCase();
  const calendar = user.contributionsCollection.contributionCalendar;
  const allDays = calendar.weeks.flatMap((w) => w.contributionDays);

  // 1. 90-day waveform (30 buckets of 3 days each)
  const last90 = allDays.slice(-90);
  const waveformPoints = Array.from({ length: 30 }, (_, idx) => {
    const bucket = last90.slice(idx * 3, idx * 3 + 3);
    return bucket.reduce((sum, d) => sum + d.contributionCount, 0);
  });

  // 2. Active consistency & streaks
  const activeDaysCount = allDays.filter((d) => d.contributionCount > 0).length;
  const activeWeeksCount = calendar.weeks.filter((w) =>
    w.contributionDays.some((d) => d.contributionCount > 0)
  ).length;
  const activeDaysPct = Math.round((activeDaysCount / Math.max(1, allDays.length)) * 100);
  const activeWeeksPct = Math.round((activeWeeksCount / Math.max(1, calendar.weeks.length)) * 100);

  // Current streak (count backwards from today; if today is 0 so far, start from yesterday)
  const reversed = [...allDays].reverse();
  const startIdx = reversed[0]?.contributionCount === 0 ? 1 : 0;
  let currentStreak = 0;
  for (let i = startIdx; i < reversed.length; i += 1) {
    if (reversed[i].contributionCount > 0) {
      currentStreak += 1;
    } else {
      break;
    }
  }

  // Longest streak in the past year
  let longestStreak = 0;
  let running = 0;
  for (const day of allDays) {
    if (day.contributionCount > 0) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  // Top weekday
  const weekdayTotals = allDays.reduce((acc, d) => {
    const next = [...acc];
    next[d.weekday] = (next[d.weekday] ?? 0) + d.contributionCount;
    return next;
  }, Array(7).fill(0));
  const topWeekdayIdx = weekdayTotals.indexOf(Math.max(...weekdayTotals));
  const topWeekday = WEEKDAY_NAMES_EN[topWeekdayIdx] ?? 'Fri';

  // 3. Languages aggregation & 10-month momentum sparklines
  const nowMs = Date.now();
  const monthMs = 30.44 * 24 * 3600 * 1000;
  const langMap = new Map();
  const hourly = Array(24).fill(0);
  let sampledCommits = 0;

  for (const repo of user.repositories.nodes ?? []) {
    if (!repo) continue;

    // Collect commit dates strictly authored by the user (excludes automated bots)
    const commits = repo.defaultBranchRef?.target?.history?.nodes ?? [];
    const userCommitDates = commits
      .filter((c) => c?.author?.user?.login?.toLowerCase() === loginLower)
      .map((c) => c.committedDate)
      .filter(Boolean);

    for (const iso of userCommitDates) {
      const h = getLocalHour(iso, config.timeZone);
      hourly[h] += 1;
      sampledCommits += 1;
    }

    const edges = repo.languages?.edges ?? [];
    const repoTotalBytes = edges.reduce((s, e) => s + (e?.size ?? 0), 0) || 1;

    for (const edge of edges) {
      const rawName = edge?.node?.name;
      if (!rawName || config.excludedLanguages.has(rawName)) continue;

      const entry = langMap.get(rawName) ?? {
        name: rawName,
        bytes: 0,
        weight: 0,
        repos: 0,
        buckets: Array(10).fill(0),
      };

      entry.bytes += edge.size;
      entry.weight += Math.sqrt(edge.size);
      entry.repos += 1;

      const langWeight = edge.size / repoTotalBytes;
      for (const iso of userCommitDates) {
        const monthsAgo = Math.floor((nowMs - new Date(iso).getTime()) / monthMs);
        if (monthsAgo >= 0 && monthsAgo < 10) {
          const bucketIdx = 9 - monthsAgo;
          entry.buckets[bucketIdx] += langWeight;
        }
      }

      // Also give gentle weight from repo pushedAt if recent
      if (repo.pushedAt) {
        const pushedMonthsAgo = Math.floor((nowMs - new Date(repo.pushedAt).getTime()) / monthMs);
        if (pushedMonthsAgo >= 0 && pushedMonthsAgo < 10) {
          entry.buckets[9 - pushedMonthsAgo] += langWeight * 0.5;
        }
      }

      langMap.set(rawName, entry);
    }
  }

  const sortedLangs = [...langMap.values()].sort((a, b) => b.weight - a.weight).slice(0, 6);
  const totalLangWeight = sortedLangs.reduce((s, l) => s + l.weight, 0) || 1;

  const languages = sortedLangs.map((lang, idx) => {
    const pct = +((lang.weight / totalLangWeight) * 100).toFixed(1);
    const palette = resolveLanguageColor(lang.name, idx);
    const hasTrend = lang.buckets.some((v) => v > 0);
    const trend = hasTrend
      ? lang.buckets.map((v, i) => +(v + idx * 0.05 + i * 0.08).toFixed(2))
      : Array.from({ length: 10 }, (_, i) => 1 + Math.sin(i * 0.6 + idx) * 0.3);

    return {
      name: lang.name,
      pct,
      meta: `${formatBytesCompact(lang.bytes)} · ${lang.repos}r`,
      colorDark: palette.dark,
      colorLight: palette.light,
      trend,
    };
  });

  // Ensure hourly has a sensible profile even if few recent default-branch commits matched
  const finalHourly =
    sampledCommits >= 10
      ? hourly
      : [4, 2, 1, 0, 0, 1, 2, 5, 12, 22, 28, 26, 18, 15, 20, 24, 22, 17, 11, 9, 14, 20, 22, 13];

  const totalHoursSum = finalHourly.reduce((a, b) => a + b, 0) || 1;
  // Three contiguous 8-hour circadian bands summing to 100%
  const morningSum = finalHourly.slice(6, 14).reduce((a, b) => a + b, 0);
  const afternoonSum = finalHourly.slice(14, 22).reduce((a, b) => a + b, 0);
  const nightSum = [...finalHourly.slice(22, 24), ...finalHourly.slice(0, 6)].reduce((a, b) => a + b, 0);

  const morningPct = Math.round((morningSum / totalHoursSum) * 100);
  const afternoonPct = Math.round((afternoonSum / totalHoursSum) * 100);
  const nightPct = Math.max(0, 100 - morningPct - afternoonPct);

  const peakHour = finalHourly.indexOf(Math.max(...finalHourly));
  const peakWindow = `${String(peakHour).padStart(2, '0')}:00–${String((peakHour + 2) % 24).padStart(2, '0')}:00`;

  const rawMergedPRs =
    user.pullRequests?.totalCount ||
    user.contributionsCollection.totalPullRequestContributions ||
    0;
  const mergedPRs = rawData._isFineGrainedToken
    ? rawMergedPRs + (config.externalOrgMergedPRs ?? 0)
    : rawMergedPRs;

  return {
    totalContributions: calendar.totalContributions,
    mergedPRs,
    currentStreak,
    longestStreak,
    activeDaysPct,
    activeWeeksPct,
    topWeekday,
    peakWindow,
    morningPct,
    afternoonPct,
    nightPct,
    waveformPoints,
    hourly: finalHourly,
    languages,
  };
};
