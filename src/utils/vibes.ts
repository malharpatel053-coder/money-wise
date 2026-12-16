import type {
  BudgetSettings,
  DashboardSummary,
  ExpenseMemeReaction,
  MemeCardItem,
  SavingsGoal,
  StudentVibe,
  Transaction,
} from '../types/finance';
import { formatINR, getEffectiveNeedLevel } from './finance';

export function computeStudentVibe(
  summary: DashboardSummary,
  goal: SavingsGoal,
  budget: BudgetSettings
): StudentVibe {
  const topSlice = summary.categoryBreakdown[0];
  const budgetPct =
    budget.monthlyLimit > 0 ? Math.round((summary.thisMonthOut / budget.monthlyLimit) * 100) : 0;

  if (summary.goalProgress.status === 'reached') {
    return {
      statusLabel: 'Goal Secured',
      headline: `${goal.title} fund? Officially unlocked.`,
      subline: `Balance stands at ${formatINR(summary.balance)} — zero gatekeeping, pure discipline.`,
      tone: 'positive',
    };
  }

  if (summary.balance < 0 || (budget.monthlyLimit > 0 && summary.thisMonthOut > budget.monthlyLimit)) {
    return {
      statusLabel: 'Wallet Check',
      headline: 'Plot twist: your wallet needs a timeout.',
      subline: `Monthly spending hit ${formatINR(summary.thisMonthOut)} (${budgetPct}% of budget). Time to pause impulse buys.`,
      tone: 'danger',
    };
  }

  if (topSlice && topSlice.percentage >= 40) {
    return {
      statusLabel: 'Snack Watch',
      headline: `${topSlice.category} is stealing ${topSlice.percentage}% of the bag.`,
      subline:
        summary.goalProgress.dailySaveNeeded !== null
          ? `Skip one treat and save ${formatINR(summary.goalProgress.dailySaveNeeded)}/day to lock in ${goal.title}.`
          : `Trim ${topSlice.category} by ₹50 a week to boost your savings balance.`,
      tone: 'warning',
    };
  }

  if (summary.noSpendStreak >= 3) {
    return {
      statusLabel: 'Locked In',
      headline: `${summary.noSpendStreak}-day no-spend streak. Unstoppable.`,
      subline: `You are ${summary.goalProgress.percentage}% of the way to ${goal.title}. Keep the momentum clean.`,
      tone: 'positive',
    };
  }

  return {
    statusLabel: 'Main Character Pace',
    headline: `Stacking quietly toward ${goal.title}.`,
    subline:
      summary.goalProgress.dailySaveNeeded !== null
        ? `${formatINR(summary.goalProgress.dailySaveNeeded)} a day keeps the ${goal.targetDate} deadline green.`
        : `Current balance is ${formatINR(summary.balance)} — log entries daily to keep your streak alive.`,
    tone: 'info',
  };
}

export function evaluateExpenseMemeReaction(
  tx: Transaction,
  summary: DashboardSummary,
  goal: SavingsGoal
): ExpenseMemeReaction {
  const needLevel = getEffectiveNeedLevel(tx);
  const isBadSpend = needLevel === 'not_needed' || summary.balance < 0;

  if (!isBadSpend) {
    return {
      id: `${tx.id}-appreciate`,
      verdict: 'appreciate',
      badgeText: 'Appreciated · Needed Spend',
      headline: `Smart spend on ${tx.category}!`,
      subtext: `Marking ${formatINR(tx.amount)} as Needed keeps your ${goal.title} plan on track with ${summary.saverScore.neededRatio}% essential spending.`,
      imageSrc: '/src/assets/images/meme_needed_win_1797405084146.jpg',
      imageAlt: 'Happy student giving double thumbs up next to textbooks and a glowing green savings jar',
      topCaption: 'SPENDING ONLY ON WHAT WAS ACTUALLY NEEDED',
      bottomCaption: `RESPECT · NEEDED ${tx.category.toUpperCase()} (${formatINR(tx.amount)})`,
      category: tx.category,
      amount: tx.amount,
    };
  }

  const daysLost =
    summary.goalProgress.dailySaveNeeded && summary.goalProgress.dailySaveNeeded > 0
      ? Math.max(1, Math.round(tx.amount / summary.goalProgress.dailySaveNeeded))
      : null;

  const delayNote = daysLost
    ? ` That equals ~${daysLost} ${daysLost === 1 ? 'day' : 'days'} of saving for ${goal.title}.`
    : '';

  return {
    id: `${tx.id}-warning`,
    verdict: 'warning',
    badgeText: 'Mistake Alert · Not Needed',
    headline: `Hold up! Don't repeat this ${tx.category} impulse buy.`,
    subtext: `${formatINR(tx.amount)} went to a Not Needed spend.${delayNote} Skip the next impulse buy to protect your Saver Score (${summary.saverScore.score}/900).`,
    imageSrc: '/src/assets/images/meme_dont_repeat_1797405083058.jpg',
    imageAlt: 'Shocked student holding up a stop hand sign at impulse shopping bags while piggy bank disapproves',
    topCaption: "WAIT — DON'T DO THIS MISTAKE AGAIN",
    bottomCaption: `NOT NEEDED ${tx.category.toUpperCase()} (${formatINR(tx.amount)}) SLOWS ${goal.title.toUpperCase()}`,
    category: tx.category,
    amount: tx.amount,
  };
}

export function getContextualMemes(
  summary: DashboardSummary,
  goal: SavingsGoal,
  budget: BudgetSettings
): MemeCardItem[] {
  const topSlice = summary.categoryBreakdown[0];
  const topCat = topSlice ? topSlice.category : 'Snacks';
  const topAmt = topSlice ? formatINR(topSlice.amount) : '₹0';
  const topPct = topSlice ? `${topSlice.percentage}%` : '0%';
  const dailyPace =
    summary.goalProgress.dailySaveNeeded !== null
      ? `${formatINR(summary.goalProgress.dailySaveNeeded)}/day`
      : formatINR(summary.goalProgress.remainingNeeded);
  const budgetPct =
    budget.monthlyLimit > 0 ? Math.round((summary.thisMonthOut / budget.monthlyLimit) * 100) : 0;

  return [
    {
      id: 'snack-temptation',
      title: 'The Canteen Dilemma',
      imageSrc: '/src/assets/images/meme_snack_temptation_1797402348744.jpg',
      imageAlt: 'Illustrated student sweating over choosing between iced coffee with samosas or saving for headphones',
      topCaption: `ME TRYING TO SAVE ${dailyPace.toUpperCase()} FOR ${goal.title.toUpperCase()}`,
      bottomCaption: `${topCat.toUpperCase()} ALREADY TOOK ${topPct} (${topAmt}) THIS CYCLE`,
      tagText: `${topCat} · ${topPct} of spend`,
    },
    {
      id: 'needed-appreciation',
      title: 'Smart Needed Spend W',
      imageSrc: '/src/assets/images/meme_needed_win_1797405084146.jpg',
      imageAlt: 'Happy student giving double thumbs up next to textbooks and a glowing green savings jar',
      topCaption: 'ME AFTER SPENDING ONLY ON NEEDED ESSENTIALS',
      bottomCaption: `${summary.saverScore.neededRatio}% NEEDED SPEND · SAVER SCORE ${summary.saverScore.score}`,
      tagText: `${summary.saverScore.neededRatio}% needed spend`,
    },
    {
      id: 'dont-repeat-mistake',
      title: "Don't Make This Mistake",
      imageSrc: '/src/assets/images/meme_dont_repeat_1797405083058.jpg',
      imageAlt: 'Shocked student holding up a stop hand sign at impulse shopping bags while piggy bank disapproves',
      topCaption: "BRO STOP — DON'T REPEAT IMPULSE SPENDS",
      bottomCaption: `${100 - summary.saverScore.neededRatio}% NOT NEEDED · PROTECT ${goal.title.toUpperCase()}`,
      tagText: `Impulse check · ${100 - summary.saverScore.neededRatio}%`,
    },
    {
      id: 'locked-in',
      title: 'Locked-In Saver Mode',
      imageSrc: '/src/assets/images/meme_locked_in_1797402349301.jpg',
      imageAlt: 'Illustrated calm student wearing sunglasses and headphones beside a rising emerald savings chart',
      topCaption: `NO-SPEND STREAK: ${summary.noSpendStreak} ${summary.noSpendStreak === 1 ? 'DAY' : 'DAYS'}`,
      bottomCaption: `${formatINR(summary.balance)} STACKED · ${summary.goalProgress.percentage}% TO GOAL`,
      tagText: `${summary.goalProgress.percentage}% goal progress`,
    },
    {
      id: 'wallet-shock',
      title: 'Post-Weekend Receipt Audit',
      imageSrc: '/src/assets/images/meme_wallet_shock_1797402349625.jpg',
      imageAlt: 'Illustrated shocked cartoon wallet with winged receipts flying out',
      topCaption: `"IT WAS ONLY ONE SMALL TREAT"`,
      bottomCaption: `TOTAL SPENT: ${formatINR(summary.totalOut)} (${budgetPct}% OF MONTHLY BUDGET)`,
      tagText: `Total out · ${formatINR(summary.totalOut)}`,
    },
  ];
}

export function applyKeypadKey(current: string, key: string): string {
  if (key === 'B') {
    return current.slice(0, -1);
  }
  if (key === '.') {
    if (current.includes('.')) return current;
    return current === '' ? '0.' : `${current}.`;
  }
  if (!/^[0-9]$/.test(key)) {
    return current;
  }
  const dotIdx = current.indexOf('.');
  if (dotIdx !== -1 && current.length - dotIdx - 1 >= 2) {
    return current;
  }
  if (current === '0') {
    return key === '0' ? '0' : key;
  }
  if (current.length >= 7) {
    return current;
  }
  return `${current}${key}`;
}
