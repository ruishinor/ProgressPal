import type { CourseStatusVariant } from '@/lib/progress';
import type { LongFormProgressView } from '@/lib/progress';
import type {
  AchievementCategory,
  CampaignPosition,
  CourseItemType,
  LearnerAvatarConfig,
  ProgressStatus,
} from '@/lib/domain';

export type RpgOfficialLink = {
  label: string;
  url: string;
};

export type RpgCourseProgressSummary = {
  completedRequiredItemCount: number;
  completionPercent: number;
  requiredItemCount: number;
};

export type RpgHubIdentity = {
  classLabel: string;
  guildLabel: string;
  pathLabel: string;
  rankLabel: string;
};

export type RpgHubRecentActivity = {
  date: string;
  id: string;
  label: string;
  timestamp: string;
};

export type RpgHubWeeklyProgress = {
  completedRequiredItemCount: number;
  savedProgressCount: number;
  sessionCount: number;
  totalMinutes: number;
  weekEndDate: string;
  weekStartDate: string;
  xpEarned: number;
};

export type RpgQuestSummary = {
  rewardLabel: string;
  estimatedMinutes: number;
  id: string;
  longFormProgress: LongFormProgressView | null;
  officialLink: RpgOfficialLink | null;
  required: boolean;
  status: ProgressStatus | 'not_started';
  statusLabel: string;
  statusVariant: CourseStatusVariant;
  title: string;
  type: CourseItemType;
  typeLabel: string;
  unitId: string;
  unitTitle: string;
};

export type RpgModuleSummary = {
  completedRequiredItemCount: number;
  completionPercent: number;
  estimatedMinutes: number;
  id: string;
  itemCount: number;
  /** The required task to continue with in this module, if any is left. */
  nextQuestId: string | null;
  officialLink: RpgOfficialLink | null;
  quests: RpgQuestSummary[];
  requiredItemCount: number;
  statusLabel: string;
  statusVariant: CourseStatusVariant;
  title: string;
  typeLabel: string;
};

export type RpgQuestRecommendation =
  | {
      state: 'actionable' | 'needs_attention';
      quest: RpgQuestSummary;
      remainingRequiredCount: number;
      optionalRemainingCount: number;
    }
  | {
      state: 'required_complete';
      quest: null;
      remainingRequiredCount: 0;
      optionalRemainingCount: number;
    }
  | {
      state: 'unavailable';
      quest: null;
    };

export type RpgHubSummary = {
  campaignPosition: CampaignPosition;
  recommendation: RpgQuestRecommendation;
  courseProgress: RpgCourseProgressSummary;
  currentModule: RpgModuleSummary | null;
  identity: RpgHubIdentity;
  learnerAvatarConfig: LearnerAvatarConfig | null;
  learnerName: string;
  recentActivity: RpgHubRecentActivity[];
  studySummary: {
    sessionCount: number;
    totalMinutes: number;
  };
  weeklyProgress: RpgHubWeeklyProgress;
  weekFour: RpgModuleSummary | null;
  xpSummary: {
    currentLevelXp: number;
    currentLevelTargetXp: number;
    levelProgressLabel: string;
    level: number;
    levelProgressPercent: number;
    totalXp: number;
    xpToNextLevel: number;
  };
};

export type RpgHudSummary = Pick<
  RpgHubSummary,
  | 'identity'
  | 'learnerAvatarConfig'
  | 'learnerName'
  | 'recommendation'
  | 'xpSummary'
>;

export type RpgCourseMapSummary = {
  completedRequiredItemCount: number;
  completionPercent: number;
  currentModule: RpgModuleSummary | null;
  modules: RpgModuleSummary[];
  requiredItemCount: number;
  unitCount: number;
  weekFour: RpgModuleSummary | null;
};

export type RpgBadgeStatus = 'earned' | 'locked';

export type RpgBadgeSummary = {
  category: AchievementCategory;
  categoryLabel: string;
  description: string;
  earned: boolean;
  earnedAt: string | null;
  id: string;
  order: number;
  requirementText: string;
  status: RpgBadgeStatus;
  statusLabel: 'Earned' | 'Locked';
  title: string;
  triggerSourceId: string | null;
};

export type RpgBadgeGallerySummary = {
  badges: RpgBadgeSummary[];
  earnedBadgeCount: number;
  lockedBadgeCount: number;
  totalBadgeCount: number;
};

/** An earned badge for the Hero Profile's short "recent badges" list. */
export type RpgHeroRecentBadge = {
  id: string;
  title: string;
  unlockedAt: string;
};

export type RpgHeroProfileSummary = {
  badges: {
    earnedBadgeCount: number;
    totalBadgeCount: number;
  };
  /** At most three earned badges, newest first (see selectRecentBadges). */
  recentBadges: RpgHeroRecentBadge[];
  courseProgress: RpgCourseProgressSummary;
  hasLocalActivity: boolean;
  identity: RpgHubIdentity;
  learnerAvatarConfig: LearnerAvatarConfig | null;
  learnerName: string;
  recentActivity: RpgHubRecentActivity[];
  studySummary: {
    sessionCount: number;
    totalMinutes: number;
  };
  xpSummary: {
    currentLevelXp: number;
    currentLevelTargetXp: number;
    levelProgressLabel: string;
    level: number;
    levelProgressPercent: number;
    totalXp: number;
    xpToNextLevel: number;
  };
};

export type RpgStudyResourceSummary = {
  rewardLabel: string;
  estimatedMinutesLabel: string;
  itemId: string;
  itemType: CourseItemType;
  longFormProgress: LongFormProgressView | null;
  officialLink: RpgOfficialLink | null;
  progressStatus: ProgressStatus | 'not_started';
  required: boolean;
  savedProgress: {
    completedAt: string | null;
    confidence: number;
    evidenceText: string | null;
    notes: string | null;
    startedAt: string | null;
    status: ProgressStatus;
    updatedAt: string;
  } | null;
  statusLabel: string;
  statusVariant: CourseStatusVariant;
  title: string;
  typeLabel: string;
  unitId: string;
  unitTitle: string;
};
