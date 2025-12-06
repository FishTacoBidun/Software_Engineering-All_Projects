const badgeOverlay = document.getElementById("badgeOverlay");
const badgeGrid = document.getElementById("badgeGrid");
const badgeButton = document.getElementById("badgeButton");
const badgeExitButton = document.getElementById("badgeExitButton");

const BADGE_API_BASE_URL = 'http://localhost:3002/api';
let currentLevelNum = null; //track current level
let finalTime = 0;
let playerHealth = 3;

 if (currentLevelNum > 0 && currentLevelNum <= 3) {
    //unlock badges in the background without blocking
    checkAndUnlockBadges(currentLevelNum, finalTime, playerHealth).catch(err => {
      console.error('Error unlocking badges:', err);
    });
  }

const BADGE_CONFIG = {
  1: { emoji: "🥇", description: "Complete Level 1" },  //level 1 Complete
  2: { emoji: "⏱️", description: "Complete Level 1 In Under 0:15" },  //level 1 Under 0:15
  3: { emoji: "❤️", description: "Complete Level 1 With 3/3 Health" },  //level 1 With 3/3 Health
  4: { emoji: "🥈", description: "Complete Level 2" },  //level 2 Complete
  5: { emoji: "⌛", description: "Complete Level 2 In Under 1:00" },  //level 2 Under 1:00
  6: { emoji: "💖", description: "Complete Level 2 With 3/3 Health" },  //level 2 With 3/3 Health
  7: { emoji: "🥉", description: "Complete Level 3" },  //level 3 Complete
  8: { emoji: "🕔", description: "Complete Level 3 In Under 2:00" },  //level 3 Under 2:00
  9: { emoji: "❤️‍🔥", description: "Complete Level 3 With 3/3 Health" },  //level 3 With 3/3 Health
  10: { emoji: "🏅", description: "Complete All Levels" }, //complete all levels
  11: { emoji: "🕰️", description: "Complete All Level Time Challenges" }, //complete all level time challenges
  12: { emoji: "💛", description: "Complete All Level Health Challenges" }  //complete all health time challenges
};

//fetch all badges from API
async function fetchBadges() {
  try {
    const response = await fetch(`${BADGE_API_BASE_URL}/badges`);
    if (response.ok) {
      const badges = await response.json();
      //sort by badgeId
      return badges.sort((a, b) => a.badgeId - b.badgeId);
    } else {
      console.error('Failed to fetch badges');
      return [];
    }
  } catch (error) {
    console.error('Error fetching badges:', error);
    return [];
  }
}

//display badges in the grid
async function displayBadges() {
  const badges = await fetchBadges();
  badgeGrid.innerHTML = '';
  
  badges.forEach(badge => {
    const badgeElement = document.createElement('div');
    badgeElement.className = `badge-item ${badge.unlocked ? 'unlocked' : 'locked'}`;
    
    const config = BADGE_CONFIG[badge.badgeId] || { emoji: "?", description: "" };
    const emoji = config.emoji || "?";
    const description = config.description || "";
    
    badgeElement.innerHTML = `
      <div class="badge-emoji">${emoji}</div>
      <div class="badge-text">${description}</div>
    `;
    
    badgeGrid.appendChild(badgeElement);
  });
}

//show badge page
function showBadgePage() {
  badgeOverlay.style.display = "flex";
  displayBadges();
}

//hide badge page
function hideBadgePage() {
  badgeOverlay.style.display = "none";
}

//badge button event listener
if (badgeButton) {
  badgeButton.addEventListener("click", () => {
    showBadgePage();
  });
}

//badge exit button event listener
if (badgeExitButton) {
  badgeExitButton.addEventListener("click", () => {
    hideBadgePage();
  });
}

//unlock a badge by badgeId
async function unlockBadge(badgeId) {
  try {
    const response = await fetch(`${BADGE_API_BASE_URL}/badges/${badgeId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ unlocked: true })
    });
    
    if (response.ok) {
      console.log(`Badge ${badgeId} unlocked!`);
      return true;
    } else {
      console.error(`Failed to unlock badge ${badgeId}`);
      return false;
    }
  } catch (error) {
    console.error(`Error unlocking badge ${badgeId}:`, error);
    return false;
  }
}

//check and unlock badges based on level completion
async function checkAndUnlockBadges(levelNum, completionTime, completionHealth) {
  const timeInSeconds = completionTime / 1000;
  
  //level-specific badges
  if (levelNum === 1) {
    //Badge 1: Level 1 Completed
    await unlockBadge(1);
    
    //Badge 2: Level 1 Complete Under 0:15 (15 seconds)
    if (timeInSeconds <= 15) {
      await unlockBadge(2);
    }
    
    //Badge 3: Level 1 Complete With 3/3 Health
    if (completionHealth === 3) {
      await unlockBadge(3);
    }
  } else if (levelNum === 2) {
    //Badge 4: Level 2 Complete
    await unlockBadge(4);
    
    //Badge 5: Level 2 Complete Under 1:00 (60 seconds)
    if (timeInSeconds <= 60) {
      await unlockBadge(5);
    }
    
    //Badge 6: Level 2 Complete With 3/3 Health
    if (completionHealth === 3) {
      await unlockBadge(6);
    }
  } else if (levelNum === 3) {
    //Badge 7: Level 3 Complete
    await unlockBadge(7);
    
    //Badge 8: Level 3 Complete Under 2:00 (120 seconds)
    if (timeInSeconds <= 120) {
      await unlockBadge(8);
    }
    
    //Badge 9: Level 3 Complete With 3/3 Health
    if (completionHealth === 3) {
      await unlockBadge(9);
    }
  }
  
  //check composite badges (need to fetch current badge status)
  const badges = await fetchBadges();
  const badgeMap = {};
  badges.forEach(b => badgeMap[b.badgeId] = b);
  
  //Badge 10: Complete All Levels (badges 1, 4, 7)
  if (badgeMap[1]?.unlocked && badgeMap[4]?.unlocked && badgeMap[7]?.unlocked) {
    await unlockBadge(10);
  }
  
  //Badge 11: Complete All Level Time Challenges (badges 2, 5, 8)
  if (badgeMap[2]?.unlocked && badgeMap[5]?.unlocked && badgeMap[8]?.unlocked) {
    await unlockBadge(11);
  }
  
  //Badge 12: Complete All Level Health Challenges (badges 3, 6, 9)
  if (badgeMap[3]?.unlocked && badgeMap[6]?.unlocked && badgeMap[9]?.unlocked) {
    await unlockBadge(12);
  }
}