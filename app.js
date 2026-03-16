
// It will wait untill the DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {
  // Get query parameters from URL
  const params = new URLSearchParams(window.location.search);
  const username = params.get("username") || "Player";
  const topic = params.get("topic") || "animals";

  // word bank containing exact 15 words for each topic
  const wordBank = {
    animals: ["cat", "dog", "lion", "tiger", "rabbit", "zebra", "giraffe", "bear", "leopard", "kangaroo", "chimpanzee", "elephant", "panther", "donkey", "cow"],
    fruits: ["fig", "pea", "kiwi", "pear", "apple", "mango", "grape", "banana", "orange", "papaya", "avocado", "plum", "pineapple", "watermelon", "blueberry"],
    jobs: ["vet", "baker", "nurse", "pilot", "lawyer", "doctor", "teacher", "farmer", "soldier", "scientist", "mechanic", "janitor", "cashier", "architect", "waitress"],
    technology: ["app", "web", "cpu", "data", "code", "email", "mouse", "laptop", "screen", "server", "network", "monitor", "keyboard", "software", "artificial"],
    law: ["act", "law", "jury", "fine", "judge", "court", "legal", "crime", "appeal", "verdict", "evidence", "contract", "witness", "right", "case"]
  };

  // ---------------- INDEX PAGE ----------------
  if (document.body.classList.contains("index-page")) {
    const form = document.getElementById("gameForm");
    
    // Handle from submission
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      const username = document.getElementById("username").value.trim();
      const topic = document.getElementById("topic").value;
      const mode = document.querySelector('input[name="mode"]:checked').value;
      
      // Check for empty name
      if (username === "") {
        alert("Please enter your name.");
        return;
      }
      
      // Redirect to the correct game mode
      const targetPage = mode === "classic" ? "classic.html" : "multiple.html";
      window.location.href = `${targetPage}?username=${encodeURIComponent(username)}&topic=${encodeURIComponent(topic)}`;
    });
  }

  // ---------------- CLASSIC PAGE ----------------
  if (document.body.classList.contains("classic-page")) {
    // DOM refrences
    const nameBox = document.getElementById("playerName");
    const wordContainer = document.getElementById("wordContainer");
    const levelInfo = document.getElementById("levelInfo");
    const feedback = document.getElementById("feedback");
    const scoreDisplay = document.getElementById("score");
    const submitBtn = document.getElementById("submitBtn");

    // Game variables
    let words = [...(wordBank[topic] || [])];
    let usedWords = [];
    let currentWord = "";
    let missingIndex = -1;
    let score = 0;
    let level = 1;
    const maxLevel = 15;

    // Display player name
    if (nameBox) nameBox.textContent = `Welcome, ${username}`;

    // Pick a random word from the list that hasn't been used yet
    function getRandomWord() {
      if (usedWords.length >= words.length) return null;
      let word;
      do {
        word = words[Math.floor(Math.random() * words.length)];
      } while (usedWords.includes(word));
      usedWords.push(word);
      return word;
    }

    // Setup word for current level
    function setupWord() {
      wordContainer.innerHTML = "";
      feedback.textContent = "";

      currentWord = getRandomWord();
      if (!currentWord) {
        // Game completed
        feedback.innerHTML = `
          <span class="final-message">
            <i class="fa-solid fa-flag-checkered"></i> 
            Congratulations <strong>${username}</strong>!<br>
            Your final score is <span style="color:#00ffcc">${score}</span> out of ${maxLevel}
          </span>
        `;
        submitBtn.style.display = "none";
        return;
      }

      levelInfo.textContent = `Level ${level} of ${maxLevel}`;


      // Determine how many missing letters (min 1 & max 2)
      let numMissing = 1;
      if (currentWord.length > 5) {
        numMissing = Math.random() < 0.5 ? 1 : 2; 
      }

      // Pick random indices to hide
      let missingIndices = [];
      while (missingIndices.length < numMissing) {
        let rand = Math.floor(Math.random() * currentWord.length);
        if (!missingIndices.includes(rand)) {
          missingIndices.push(rand);
        }
      }

      // create letter input boxes
      for (let i = 0; i < currentWord.length; i++) {
        const input = document.createElement("input");
        input.type = "text";
        input.maxLength = 1;

        if (missingIndices.includes(i)) {
          input.value = "";
          input.disabled = false;
          input.className = "guessInput";
        } else {
          input.value = currentWord[i];
          input.disabled = true;
        }

        input.classList.add("letterBox");
        wordContainer.appendChild(input);
      }
    }


    // check user input for current word
    function checkGuess() {
      const guessInputs = document.querySelectorAll(".guessInput");
      let allCorrect = true;

      guessInputs.forEach(input => {
        const index = Array.from(wordContainer.children).indexOf(input);
        if (input.value.toLowerCase() !== currentWord[index]) {
          allCorrect = false;
        }
      });

      if (allCorrect) {
        score++;
        level++;
        scoreDisplay.textContent = score;

        if (level > maxLevel) {
          feedback.innerHTML = `
            <span class="final-message">
              <i class="fa-solid fa-flag-checkered"></i> 
              Congratulations <strong>${username}</strong>!<br>
              Your final score is <span style="color:#00ffcc">${score}</span> out of ${maxLevel}
            </span>
          `;
          submitBtn.style.display = "none";
          return;
        }

        feedback.textContent = " Correct! Moving to next word...";
        setTimeout(setupWord, 1000);
      } else {
        feedback.textContent = " Wrong! Try again.";
      }
    }


    submitBtn.addEventListener("click", checkGuess);
    setupWord();
  }

  // ---------------- MULTIPLE PAGE ----------------
  if (document.body.classList.contains("multiple-page")) {
    // DOM refrences
    const nameBox = document.getElementById("playerName");
    const wordContainer = document.getElementById("wordContainer");
    const optionsContainer = document.getElementById("optionsContainer");
    const levelInfo = document.getElementById("levelInfo");
    const feedback = document.getElementById("feedback");
    const scoreDisplay = document.getElementById("score");

    // game variables
    let words = [...(wordBank[topic] || [])];
    let usedWords = [];
    let currentWord = "";
    let correctAnswer = "";
    let score = 0;
    let level = 1;
    const maxLevel = 15;

    if (nameBox) nameBox.textContent = `Welcome, ${username}`;

    // pick a random word not used yet
    function getRandomWord() {
      if (usedWords.length >= words.length) return null;
      let word;
      do {
        word = words[Math.floor(Math.random() * words.length)];
      } while (usedWords.includes(word));
      usedWords.push(word);
      return word;
    }

    // setup multiple choice question
    function setupQuestion() {
      wordContainer.innerHTML = "";
      optionsContainer.innerHTML = "";
      feedback.textContent = "";

      currentWord = getRandomWord();
      if (!currentWord) {
        feedback.textContent = `🎉 Game completed! Final score: ${score}`;
        return;
      }

      levelInfo.textContent = `Level ${level} of ${maxLevel}`;

      // replace a single character with "_"
      const missingIndex = Math.floor(Math.random() * currentWord.length);
      const maskedWord = currentWord
        .split("")
        .map((char, idx) => (idx === missingIndex ? "_" : char))
        .join("");

      wordContainer.textContent = maskedWord;
      correctAnswer = currentWord[missingIndex];

      // generate 4 options including the correct one
      const options = new Set([correctAnswer]);
      while (options.size < 4) {
        const randomChar = String.fromCharCode(97 + Math.floor(Math.random() * 26));
        options.add(randomChar);
      }

      // display the options
      Array.from(options).sort().forEach((letter) => {
        const btn = document.createElement("button");
        btn.textContent = letter;
        btn.addEventListener("click", () => checkAnswer(letter));
        optionsContainer.appendChild(btn);
      });
    }

    // check if selected letter is correct
    function checkAnswer(selected) {
      if (selected === correctAnswer) {
        score++;
        level++;
        scoreDisplay.textContent = score;

        if (level > maxLevel) {
          optionsContainer.innerHTML = ""; 

          feedback.innerHTML = `
          <span class="final-message">
            <i class="fa-solid fa-flag-checkered"></i> 
            Congratulations <strong>${username}</strong>!<br>
            Your final score is <span style="color:#00ffcc">${score}</span> out of ${maxLevel}
          </span>
        `;

        setTimeout(() => {
          feedback.innerHTML += `
            <br><br>
            <span class="final-message">
              <i class="fa-solid fa-circle-check"></i> Thanks for playing <strong>CyberWord</strong>!
            </span>
          `;
        }, 1500);

          
          
        }

        feedback.textContent = " Correct! Moving to next word...";
        setTimeout(setupQuestion, 1000);
      } else {
        feedback.textContent = " Wrong! Try again.";
      }
    }

    setupQuestion();
  }
});
