(function () {
  "use strict";

  // 1. Ρυθμίσεις Πόντων και Ήχων
  let coins = 100;
  const spinSound = new window.Audio("spin.mp3");
  const winSound = new window.Audio("win.mp3");

  const items = ["7️⃣", "🔔", "🍒", "🍓", "🍋", "🍊", "🍑", "🍇", "🍉"];
  
  // Επιλογή στοιχείων από το HTML
  const doors = document.querySelectorAll(".door");
  const spinnerButton = document.querySelector("#spinner");
  const coinDisplay = document.querySelector("#coins-count");
  const infoText = document.querySelector(".info");
  const appContainer = document.querySelector("#app");

  // Αρχική εμφάνιση πόντων
  if (coinDisplay) coinDisplay.textContent = coins;

  if (spinnerButton) {
    spinnerButton.addEventListener("click", spin);
  }

  async function spin() {
    const btn = document.querySelector("#spinner");
    if (coins < 10) {
        alert("Δεν έχεις αρκετά κέρματα!");
        return;
    }

    // Κλείδωμα κουμπιού
    btn.style.pointerEvents = "none";
    btn.style.opacity = "0.5";

    coins -= 10;
    document.querySelector("#coins-count").textContent = coins;

    spinSound.currentTime = 0;
    spinSound.play();

    init(false, 1, 2);

    await new Promise((resolve) => setTimeout(resolve, 100));

    const spins = Array.from(doors).map((door) => {
        return new Promise((resolve) => {
            const boxes = door.querySelector(".boxes");
            const duration = parseFloat(boxes.style.transitionDuration) || 2;
            boxes.style.transform = "translateY(0)";
            setTimeout(resolve, duration * 1000);
        });
    });

    document.querySelector(".spin-icon").classList.add("spinning-icon");
    await Promise.all(spins);
    document.querySelector(".spin-icon").classList.remove("spinning-icon");
    checkResult();

    // Ξεκλείδωμα κουμπιού μετά το τέλος όλων
    btn.style.pointerEvents = "auto";
    btn.style.opacity = "1";
}

  function init(firstInit = true, groups = 1, duration = 1) {
    for (const door of doors) {
      if (firstInit) {
        door.dataset.spinned = "0";
      }

      const boxes = door.querySelector(".boxes");
      const boxesClone = boxes.cloneNode(false);
      const pool = [];

      if (firstInit) {
        pool.push("❓");
      } else {
        const lastEmoji = boxes.querySelector(".box").textContent;
        pool.push(lastEmoji);

        const arr = [];
        for (let n = 0; n < (groups > 0 ? groups : 1); n++) {
          arr.push(...items);
        }
        pool.push(...shuffle(arr));

        boxesClone.addEventListener("transitionstart", function () {
            door.dataset.spinned = "1";
            this.querySelectorAll(".box").forEach((box) => {
              box.style.filter = "blur(1px)";
            });
          }, { once: true });

        boxesClone.addEventListener("transitionend", function () {
            this.querySelectorAll(".box").forEach((box, index) => {
              box.style.filter = "blur(0)";
              if (index > 0) this.removeChild(box);
            });
          }, { once: true });
      }

      for (let i = pool.length - 1; i >= 0; i--) {
        const box = document.createElement("div");
        box.classList.add("box");
        box.textContent = pool[i];
        boxesClone.appendChild(box);
      }

      boxesClone.style.transitionDuration = `${duration}s`;
      boxesClone.style.transform = `translateY(-${door.clientHeight * (pool.length - 1)}px)`;
      door.replaceChild(boxesClone, boxes);
    }
  }

  function checkResult() {
    const results = Array.from(doors).map(door => door.querySelector(".box").textContent);
    const winningSymbol = results[0]; 
    const infoText = document.querySelector(".info");
    const appContainer = document.querySelector("#app");

    // Αφαίρεση παλιών animations για να μπορούν να ξαναμπούν
    infoText.classList.remove("animate-pulse");
    appContainer.classList.remove("animate-shake");

    if (results[0] === results[1] && results[1] === results[2]) {
        winSound.play();
        
        // Υπολογισμός κέρδους (όπως πριν)
        let prize = (winningSymbol === "7️⃣") ? 500 : (winningSymbol === "💎" || winningSymbol === "🔔") ? 200 : 100;
        coins += prize;
        document.querySelector("#coins-count").textContent = coins;

        // Εφέ Νίκης
        infoText.innerHTML = `JACKPOT! 🎉 +${prize}`;
        infoText.style.color = "#6bff8b";
        infoText.classList.add("animate-pulse"); // ΠΑΛΜΟΣ
        
        appContainer.style.backgroundColor = "#ffd700";
        setTimeout(() => { appContainer.style.backgroundColor = "#212121"; }, 700);
        
    } else {
        infoText.textContent = "Try again!";
        infoText.style.color = "white";
        
        // Αν τελειώσουν τα λεφτά, κάνε όλη την οθόνη να τρέμει
        if (coins < 10) {
            appContainer.classList.add("animate-shake");
            infoText.textContent = "GAME OVER - NO COINS!";
            infoText.style.color = "#ff4d4d";
        }
    }
    
    document.querySelector("#spinner").style.pointerEvents = "auto";
}

  function shuffle([...arr]) {
    let m = arr.length;
    while (m) {
      const i = Math.floor(Math.random() * m--);
      [arr[m], arr[i]] = [arr[i], arr[m]];
    }
    return arr;
  }

  init();
})();