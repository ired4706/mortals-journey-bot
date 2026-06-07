export const LEADERBOARD_TYPES = {
  level: {
    label: "Level",
    sort: (a: any, b: any) => {
      if (b.level !== a.level) {
        return b.level - a.level;
      }
      return b.exp - a.exp;
    },
  },

  stones: {
    label: "Linh Thạch",
    sort: (a: any, b: any) => b.spiritStones - a.spiritStones,
  },

  messages: {
    label: "Messages",
    sort: (a: any, b: any) => b.messageCount - a.messageCount,
  },
} as const;
