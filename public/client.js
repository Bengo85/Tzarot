let socket;

// if (window.location.hostname == "10.0.0.25" || window.location.hostname === '127.0.0.1') {
//     // Connecting from within the local network
//     socket = io("http://10.0.0.25:3000/");
// } else {
//     // Connecting from outside the local network
//     socket = io("http://[your-router-external-ip]:3000/");
// }


socket = io()
// socket = io("localhost:3000")

const turnBtn = document.getElementById('turn');
const diceContainer = document.querySelector('.dice');
const reRollButton = document.querySelector('#reroll-btn');
const sortButton = document.querySelector('#sort-btn');
const storeButton = document.querySelector('#store');

var counters = document.getElementById("counterContainer");

const cardImg = document.getElementById('card-img');
const cardName = document.getElementById("cardName");

const pointCounter = document.getElementById("calcPoints");

const cards = [
    { src: "./Cards/מטבע.png", name: "מטבע", weight: 1, bot: 1 }, // 0
    { src: "./Cards/סירה4.png", name: "קרב ימי 1000", weight: 3, bot: 1000 }, // 1/
    { src: "./Cards/סירה3.png", name: "קרב ימי 500", weight: 3, bot: 500 }, // 2
    { src: "./Cards/סירה2.png", name: "קרב ימי 300", weight: 3, bot: 300 }, // 3
    { src: "./Cards/קוסמת.png", name: "קוסמת", weight: 3, bot: 8 }, // 4
    { src: "./Cards/הפסקת אש.png", name: "הפסקת אש", weight: 2, bot: 11 }, // 5
    { src: "./Cards/קברניט.png", name: "קברניט", weight: 3, bot: 4 }, // 6
    { src: "./Cards/יהלום.png", name: "יהלום", weight: 3, bot: 2 }, // 7
    { src: "./Cards/gulgulet1.png", name: "גולגולת", weight: 3, bot: 61 }, // 8
    { src: "./Cards/gulgulet2.png", name: "שתי גולגלות", weight: 2, bot: 62 }, // 9
    { src: "./Cards/סופה.png", name: "סופה", weight: 2, bot: 10 }, // 10
    { src: "./Cards/מאנקי ביזנס.png", name: "Monkey Business", weight: 2, bot: 5 }, // 11
    { src: "./Cards/תיבה.png", name: "תיבת אוצר", weight: 3, bot: 9 }, // 12
];
const blank = "./Cards/blank.png";

const colors = {
    red: "red",
    diamond: "#1ba7e3",
    monkey: "#977477",
    tuki: "#2a962a",
    coin: "#e3d61b",
    swords: "#d6e1d6",
    island: "#cf3232",
}

const audio = new Audio("./take.mp3");

const STOP = 500;

var state = {
    initialized: false,

    diceValues: [],
    lockedDice: [0, 0, 0, 0, 0, 0, 0, 0],
    card: -1,

    island: false,
    noMoreIsland: false,
    skulls: 0, 
    witch: false, 
    witchUsed: false, 
    stormOneReRoll: false, 
    rolls: 0,
    battleWon: 0, 
    treasureLastCounter: [0, 0, 0, 0, 0, 0], 
    // treasureLockedDice: [], 
    // treasureDice: [],
    savedTreasure: [0, 0, 0, 0, 0, 0],

    points: [],
    turn: -1,
    win: false,
    immediate: false,
    turnPoints: 0,
    winnerID: "",
    stopperID: "",
    gameOver: false
}

/* state:
initialized, diceValues, lockedDice, card, island: false, noMoreIsland: false,
skulls: 0, witch: false, witchUsed: false, stormOneReRoll: false, rolls: 0,
battleWon: 0, 
treasureLastCounter: [0, 0, 0, 0, 0, 0], treasureLockedDice, treasureDice,
points, turn, win, turnPoints
*/

var witch = false;

var id;
var playerIndex;
var myPoints = 0;

function generateCard() {
    cardImg.src = blank;
    cardName.innerHTML = " "
}

// Generate dice container
function generateDice() {
    diceContainer.innerHTML = '';
    state.diceValues = [];
  
    for (let i = 0; i < 8; i++) {
        const die = document.createElement('div');
        die.classList.add('die');
        die.dataset.index = i;
        diceContainer.appendChild(die);
    }
  
    //addDieEventListeners();
}

function resetState() {
    state.island = false;
    state.noMoreIsland = false;
    state.stormOneReRoll = 0;
    state.diceValues = [];
    state.lockedDice = [0, 0, 0, 0, 0, 0, 0, 0];
    state.treasureLastCounter = [0, 0, 0, 0, 0, 0];
    // state.treasureLockedDice = [];
    // state.treasureDice = [];
    state.savedTreasure = [0, 0, 0, 0, 0, 0];
    state.turnPoints = 0;
    state.win = false;
}

function getCardName() {
    return cards[state.card].name;
}

function rollDice() {
    diceContainer.innerHTML = '';
    resetState();
    
    for (let i = 0; i < 8; i++) {
        const die = document.createElement('div');
        die.classList.add('die');
        die.dataset.index = i;
  
        // Check if die is locked and preserve its value if so
        let value = Math.floor(Math.random() * 6) + 1;
  
        if (value === 1) {
          die.classList.add('red');
          die.textContent = 'גולגולת';
          state.skulls++;
        } else if (value === 2) {
          die.textContent = 'יהלום';
          die.classList.add("diamond")
        } else if (value === 3) {
          die.textContent = 'קוף';
          die.classList.add("monkey")
        } else if (value === 4) {
          die.textContent = 'תוכי';
          die.classList.add("tuki")
        } else if (value === 5) {
          die.textContent = 'מטבע';
          die.classList.add("coin")
        } else {
          die.textContent = 'חרבות';
          die.classList.add("swords")
        }
  
        diceContainer.appendChild(die);
        state.diceValues.push(value);
    }

    if (state.skulls >= 4) {
        state.island = true;
    }

    var cardName = getCardName();
    if ((cardName == "קרב ימי 300") || (cardName == "קרב ימי 500") || (cardName == "קרב ימי 1000")) {
        var swords = 0;
        state.diceValues.forEach(die => {
            if (die == 6) swords++;
        });

    
        state.battleWon = checkBattle(cardName, swords)
    }

    state.initialized = true;
    sendNewState();
}

function checkBattle(cardName, swords) {
    var wantedSwords = 2;
    if (cardName == "קרב ימי 500") wantedSwords = 3;
    else if (cardName == "קרב ימי 1000") wantedSwords = 4;
  
    if (state.skulls >= 3 && state.battleWon == 0) return 0;
    if (state.skulls >= 3 && (state.battleWon == 1 && swords >= wantedSwords)) return 2;
  
    if (swords >= wantedSwords) return 1;
    else return 0;
}

function removeLocked() {
    const dice = document.querySelectorAll('.die');
    dice.forEach(die => {
        die.classList.remove("locked");
        die.classList.remove("lockedOther");
    })
    state.lockedDice = [0, 0, 0, 0, 0, 0, 0, 0];
    updateLocked();
}

function reRoll() {
    const dice = document.querySelectorAll('.die');
    //state.lockedDice = [];
    state.savedTreasure = [0, 0, 0, 0, 0, 0];
    let gulgolet = 0;

    var lockedDice = []

    let rolledSkull = false; // wheter a skull was rolled - used in dead island

    var i = 0;
    dice.forEach(die => {
        if (state.lockedDice[i] == 1) {
            if (state.diceValues[i] == 1) {
                die.classList.remove('locked');
                gulgolet++;
            }
            lockedDice.push(i);
            state.savedTreasure[i] = 0;
            //state.treasureLockedDice.push(state.diceValues[i]);
        }

        if (state.lockedDice[i] == 0 && state.diceValues[i] != 1) {
            //state.treasureDice.push(die);
            //die.classList.add("treasure")
            state.savedTreasure[i] = 1;
        }

        //die.classList.remove("treasure")
        
        i++;
    });

    //treasureLockedDice = lockedDice;

    if (lockedDice.length > 8) {
        alert('איך?????');
        return;
    } else if (gulgolet > 0 && !state.witch) {
        alert('The "גולגולת" die cannot be re-rolled.');
        return;
    } else if (lockedDice.length <= 1) {
        alert('בחייאת יא רמד');
        return;
    } else if (gulgolet == 1 && state.witch && ((state.island && !state.noMoreIsland) || state.skulls < 3)) {
        state.witch = false;
        gulgolet = 0;
        state.skulls--;
        state.witchUsed = true;
    } else if (state.island && state.noMoreIsland) {
        alert("לא יצאה לך גולגולת גבר");
        return;
    } else if (state.skulls >= 3 && !state.island) {
        alert('שלוש גולגולת אחינו');
        removeLocked();
        return;
    } else if (gulgolet != 0) {
        alert("לא אחי")
        return;
    } else if (state.stormOneReRoll && !(state.island && !state.noMoreIsland)) {
        alert("היו לך רק שני גלגולים יא חנטריש");
        removeLocked();
        return;
    }

    lockedDice.forEach(die => {
        const i = dice[die].dataset.index;
        dice[die].classList.remove('locked');
        removeColor(dice[die])


        let value = Math.floor(Math.random() * 6) + 1;
        state.diceValues[i] = value;
        if (value === 1) {
            //removeColor(dice[die])
            // die.classList.add('red');
            // die.textContent = 'גולגולת';
            state.skulls++
            rolledSkull = true;
        } else if (value === 2) {
            //removeColor(dice[die]);
            // die.classList.add("diamond")
            // die.textContent = 'יהלום';
        } else if (value === 3) {
            //removeColor(dice[die]);
            // die.classList.add("monkey")
            // die.textContent = 'קוף';
        } else if (value === 4) {
            //removeColor(dice[die]);
            // die.classList.add("tuki")
            // die.textContent = 'תוכי';
        } else if (value === 5) {
            // die.classList.add("coin")
            // die.textContent = 'מטבע';
        } else {
            // die.classList.remove('red');
            // die.classList.add("swords")
            // die.textContent = 'חרבות';
        }

        // // set 'red' class for dice with value "גולגולת"
        // if (die.textContent === 'גולגולת') {
        //     die.classList.add('red');
        // }

        //diceValues[index] = die.textContent;
    });
    //state.diceValues = diceValues;
    state.lockedDice = [0, 0, 0, 0, 0, 0, 0, 0];

    if (!rolledSkull) {
        state.noMoreIsland = true;
    }
    var cardName = getCardName();

    if (cardName == "סופה") {
        state.stormOneReRoll = 1;
    }

    if ((cardName == "קרב ימי 300") || (cardName == "קרב ימי 500") || (cardName == "קרב ימי 1000")) {
        var swords = 0;
        state.diceValues.forEach(die => {
            if (die == 6) swords++;
        });


        state.battleWon = checkBattle(cardName, swords);
    }
  
    //calcPoints();

    // if (!island && skulls >= 3 && card.name == "תיבת אוצר") {
    //     //showTreasureDice();
    // }

    state.rolls++;
    sendNewState()
}

function removeColor(die) {
    die.classList.remove('red');
    die.classList.remove('monkey');
    die.classList.remove('diamond');
    die.classList.remove('tuki');
    die.classList.remove('coin');
    die.classList.remove('swords');
}

function pickCard() {
    state.skulls = 0
    let totalWeight = 0;
    for (let i = 0; i < cards.length; i++) {
      totalWeight += cards[i].weight;
    }

    let randomNumber = Math.random() * totalWeight;
    var index = 0;
  
    for (let i = 0; i < cards.length; i++) {
      if (randomNumber < cards[i].weight) {
        index = i
        break;
      }
      randomNumber -= cards[i].weight;
    }

    if (cards[index].name == "גולגולת") {
        state.skulls = 1;
    } else if (cards[index].name == "שתי גולגלות") {
        state.skulls = 2;
    } else if (cards[index].name == "קוסמת") {
        state.witch = true;
        state.witchUsed = false;
    }
  
  
    return index
}

function drawCard() {
    state.witch = false;
    state.witchUsed = false;
    state.island = false;
    state.card = pickCard()
    sendNewState()
}

function start() {
    drawCard();
    rollDice();
}

function sortDice() {
    //diceContainer.innerHTML = '';
    var leftTreasure = [];

    if (getCardName() == "תיבת אוצר") {
        for (var i = 0; i < 8; i++) {
            if (state.savedTreasure[i]) {
                leftTreasure.push(state.diceValues[i])
            }
        }
    }
    leftTreasure.sort();
    state.savedTreasure = [0, 0, 0, 0, 0, 0, 0, 0];

    state.diceValues.sort();

    if (getCardName() == "תיבת אוצר") {
        for (var i = 0; i < 8; i++) {
            if (leftTreasure.includes(state.diceValues[i])) {
                var index = leftTreasure.indexOf(state.diceValues[i]);
                if (index !== -1) {
                    leftTreasure.splice(index, 1);
                }
                //die.classList.add("treasure");
                state.savedTreasure[i] = 1;
            }
        }
    }

    sendNewState();
}

function init() {
    generateDice();
    generateCard();
    removeDieEventListeners();
    modals();
}

function addButtonEventListeners() {
    turnBtn.addEventListener('click', start);
    turnBtn.classList.remove("unavailable");
    
    if (state.initialized) {
        turnBtn.removeEventListener('click', start);
        turnBtn.classList.add("unavailable");

        reRollButton.addEventListener('click', reRoll);
        sortButton.addEventListener("click", sortDice);
        storeButton.addEventListener("click", store);

        reRollButton.classList.remove("unavailable");
        sortButton.classList.remove("unavailable");
        storeButton.classList.remove("unavailable");

        document.addEventListener("keydown", (e) => {
            if (e.keyCode == 76) { // l
                audio.play();
            }
        });
    } else {
        reRollButton.removeEventListener('click', reRoll);
        sortButton.removeEventListener("click", sortDice);
        storeButton.removeEventListener("click", store);

        reRollButton.classList.add("unavailable");
        sortButton.classList.add("unavailable");
        storeButton.classList.add("unavailable");

        document.removeEventListener("keydown", (e) => {
            if (e.keyCode == 76) { // l
                audio.play();
            }
        });
    }
}

function removeButtonEventListeners() {
    turnBtn.removeEventListener('click', start);
    reRollButton.removeEventListener('click', reRoll);
    sortButton.removeEventListener("click", sortDice);
    storeButton.removeEventListener("click", store);

    turnBtn.classList.add("unavailable");
    reRollButton.classList.add("unavailable");
    sortButton.classList.add("unavailable");
    storeButton.classList.add("unavailable");

    document.removeEventListener("keydown", (e) => {
        if (e.keyCode == 76) { // l
            audio.play();
        }
    });
}

function addDieEventListeners() {
    var mouseDown = 0;
    document.body.onmousedown = function() {
        mouseDown = 1;
    }
    document.body.onmouseup = function() {
        mouseDown = 0;
    }
    
    const dice = document.querySelectorAll('.die');
    dice.forEach(die => {
        die.addEventListener('mouseover', () => {
            if ((state.diceValues[die.dataset.index] != 1 || state.witch) && state.initialized) {
                if (mouseDown) {
                    if (state.lockedDice[die.dataset.index] == 1) {
                        die.classList.remove('locked');
                        state.lockedDice[die.dataset.index] = 0
                        updateLocked(state);
                    } else {
                        state.lockedDice[die.dataset.index] = 1
                        updateLocked(state);

                        die.classList.remove("lockedOther");
                        die.classList.add('locked');
                    }
                }
            }
        });
        die.addEventListener('mousedown', () => {
            if ((state.diceValues[die.dataset.index] != 1 || state.witch) && state.initialized) {
                if (state.lockedDice[die.dataset.index] == 1) {
                    die.classList.remove('locked');
                    state.lockedDice[die.dataset.index] = 0
                    updateLocked(state);
                } else {
                    state.lockedDice[die.dataset.index] = 1
                    updateLocked(state);

                    die.classList.remove("lockedOther");
                    die.classList.add('locked');
                }
            }
        });
    });
}

function removeDieEventListeners() {
    var mouseDown = 0;
    
    const dice = document.querySelectorAll('.die');
    dice.forEach(die => {
        die.removeEventListener('mouseover', () => {
            if ((state.diceValues[die.dataset.index] != 1 || witch) && state.initialized) {
                if (mouseDown) {
                    if (state.lockedDice[die.dataset.index] == 1) {
                        die.classList.remove('locked');
                        state.lockedDice[die.dataset.index] = 0
                        updateLocked(state);
                    } else {
                        state.lockedDice[die.dataset.index] = 1
                        updateLocked(state);

                        die.classList.remove("lockedOther");
                        die.classList.add('locked');
                    }
                }
            }
        });
        die.removeEventListener('mousedown', () => {
            if ((state.diceValues[die.dataset.index] != 1 || witch) && state.initialized) {
                if (state.lockedDice[die.dataset.index] == 1) {
                    die.classList.remove('locked');
                    state.lockedDice[die.dataset.index] = 0
                    updateLocked(state);
                } else {
                    state.lockedDice[die.dataset.index] = 1
                    updateLocked(state);

                    die.classList.remove("lockedOther");
                    die.classList.add('locked');
                }
            }
        });
    });
}

function addEventListeners() {
    addButtonEventListeners();
    if (state.initialized) {
        addDieEventListeners();
    }
}
function removeEventListeners() {
    removeButtonEventListeners();
    removeDieEventListeners();
}

// Used to determine which cards contribute towards the full chest bonus
function contribute(arr, type) {
    for (var i = 0; i < 8; i++) {
        if (state.diceValues[i] == type) {
            arr[i] = 1;
        }
    }
    return arr
}
function calcPoints() {
    state.win = false;
    if (!state.initialized) return -1;
    // If there is a truce card, the turnn points are calculated at updatePointsClient()

    let regPoints = [0, 0, 0, 100, 200, 500, 1000, 2000, 4000]
    let gemPoints = [0, 100, 200, 400, 600, 1000, 1600, 2700, 4800, 123456 /* win */]

    var points = 0;
    var contributes = [0, 0, 0, 0, 0, 0, 0, 0];

    var diceCounter = [0, 0, 0, 0, 0, 0];
    for (var i = 0; i < 8; i++) {
        diceCounter[state.diceValues[i] - 1]++;
    }

    var cardName = getCardName();
    if (state.island) {
        if (cardName == "הפסקת אש") {
            return -1000 * diceCounter[5];
        } else {
            return 0;
        }
    }

    if (cardName == "הפסקת אש") {
        points -= diceCounter[5] * 1000;
    }

    else if (cardName == "קרב ימי 300") {
        if (state.battleWon == 1) {
            points += 300;
            points += regPoints[diceCounter[5]];
            contributes = contribute(contributes, 6);
        } else if (state.battleWon == 0) {
            points -= 300;
        }
    } else if (cardName == "קרב ימי 500") {
        if (state.battleWon == 1) {
            points += 500;
            points += regPoints[diceCounter[5]];
            contributes = contribute(contributes, 6);
        } else if (state.battleWon == 0) {
            points -= 500
        }
    } else if (cardName == "קרב ימי 1000") {
        if (state.battleWon == 1) {
            points += 1000;
            points += regPoints[diceCounter[5]];
            contributes = contribute(contributes, 6);
        } else if (state.battleWon == 0) {
            points -= 1000
        }
    }

    else if (cardName == "תיבת אוצר" && state.skulls >= 3) {
        treasureSavedCounter = [0, 0, 0, 0, 0, 0];
        for (var i = 0; i < 8; i++) {
            if (state.savedTreasure[i]) {
                treasureSavedCounter[state.diceValues[i] - 1]++;
            }
        }

        points += regPoints[treasureSavedCounter[2]];
        points += regPoints[treasureSavedCounter[3]];
        points += regPoints[treasureSavedCounter[5]];

        points += gemPoints[treasureSavedCounter[1]];
        points += gemPoints[treasureSavedCounter[4]];

        return points;
    }

    if (state.skulls < 3 && !(cardName == "הפסקת אש" && diceCounter[5] > 0)) {
        if (cardName == "יהלום") {
            diceCounter[1]++;
        } else if (cardName == "מטבע") {
            diceCounter[4]++;
        }

        if (diceCounter[1] == 9 || diceCounter[4] == 9) {
            state.win = true;
            state.immediate = true;
            state.winnerID = id;
            state.stopperID = id;
            state.gameOver = true;
            return 8008135;
        }

        if (cardName == "סופה") {
            points += 2 * gemPoints[diceCounter[1]];
            points += 2 * gemPoints[diceCounter[4]];

            contributes = contribute(contributes, 2);
            contributes = contribute(contributes, 5);
        } else {
            points += gemPoints[diceCounter[1]];
            points += gemPoints[diceCounter[4]];

            contributes = contribute(contributes, 2);
            contributes = contribute(contributes, 5);
        }

        if (cardName != "קרב ימי 300" && cardName != "קרב ימי 500" && cardName != "קרב ימי 1000" && cardName != "הפסקת אש" && cardName != "סופה") {
            points += regPoints[diceCounter[5]];
            if (diceCounter[5] >= 3) {
                contributes = contribute(contributes, 6);
            }
        }

        if (cardName == "Monkey Business") {
            points += regPoints[diceCounter[2] + diceCounter[3]];
            if (diceCounter[2] + diceCounter[3] >= 3) {
                contributes = contribute(contributes, 3);
                contributes = contribute(contributes, 4);
            }
        } else if (cardName != "סופה") {
            points += regPoints[diceCounter[2]];
            points += regPoints[diceCounter[3]];
            if (diceCounter[2] >= 3) {
                contributes = contribute(contributes, 3);
            }
            if (diceCounter[3] >= 3) {
                contributes = contribute(contributes, 4);
            }
        }

        var fullChest = true;
        for (var i = 0; i < 8; i++) {
            if (contributes[i] != 1) {
                fullChest = false;
                break;
            }
        }
        if (fullChest) {
            points += 500;
        }

        if (fullChest && cardName == "סופה") {
            points += 500;
        }

        if (cardName == "קברניט") {
            points *= 2;
        }
    }

    return points;
}

function modals() {
    // Get the modal
    var inst = document.getElementById("modalInstructions");
    var points = document.getElementById("modalPoints");
  
    // Get the image and insert it inside the modal - use its "alt" text as a caption
    var instImg = document.getElementById("img01");
    var pointsImg = document.getElementById("img02");
  
    document.getElementById("הוראות").onclick = function() {
        console.log("HHH")
        inst.style.display = "block";
        instImg.src = "./הוראות.png";
    }
    document.getElementById("נקודות").onclick = function() {
        points.style.display = "block";
        pointsImg.src = "./נקודות.png";
    }
  
    // Get the <span> element that closes the modal
    var spanInst = document.getElementsByClassName("close")[0];
    var spanPoints = document.getElementsByClassName("close")[1];
  
    // When the user clicks on <span> (x), close the modal
    spanInst.onclick = function() {
        inst.style.display = "none";
    }
    spanPoints.onclick = function() {
        points.style.display = "none";
    }
  
    pointsImg.addEventListener('click', function() {
        points.style.display = "none";
    })
    instImg.addEventListener('click', function() {
        inst.style.display = "none";
    })
}

init()

///////////////////////////

// Function to update the dice on the client
function updateDiceOnClient(newDiceValues) {
    if (newDiceValues.length < 8) return;

    diceContainer.innerHTML = '';
    state.diceValues = newDiceValues;
    for (let i = 0; i < 8; i++) {
        const die = document.createElement('div');
        die.classList.add('die');
        die.dataset.index = i;
  
        // Check if die is locked and preserve its value if so
        let value = state.diceValues[i]
  
        if (value === 1) {
          die.classList.add('red');
          die.textContent = 'גולגולת';
        } else if (value === 2) {
          die.textContent = 'יהלום';
          die.classList.add("diamond")
        } else if (value === 3) {
          die.textContent = 'קוף';
          die.classList.add("monkey")
        } else if (value === 4) {
          die.textContent = 'תוכי';
          die.classList.add("tuki")
        } else if (value === 5) {
          die.textContent = 'מטבע';
          die.classList.add("coin")
        } else {
          die.textContent = 'חרבות';
          die.classList.add("swords")
        }

        if (getCardName() == "תיבת אוצר" && state.savedTreasure[i]) {
            die.classList.add("treasure");
        }
  
        diceContainer.appendChild(die);
    }

    if (state.island) {
        document.body.style.backgroundColor = colors.island;
    } else {
        document.body.style.backgroundColor = "white";
    }
}

function sendNewState() {
    // Emit the new state to the server
    if (state.initialized) {
        state.turnPoints = calcPoints();
        state.win = state.win || myPoints >= STOP;
    }
    socket.emit('updateState', state);
}

function updateLocked() {
    socket.emit("updateLocked", state.lockedDice);
}

function updateCounters(array) {
    counters.innerHTML = ''
    for (var i = 0; i < array.length; i++) {
        var h1 = document.createElement('H1');
        h1.innerHTML = array[i];
        h1.classList.add("child")
        if (i == playerIndex) {
            h1.classList.add("myChild");
        }

        if (i == state.turn) {
            h1.classList.add("playing");
        }
        counters.appendChild(h1)
    }
}

function updateCard(card) {
    if (card == -1) {
        generateCard();
        return;
    }

    cardImg.src = cards[card].src;
    cardName.innerHTML = cards[card].name
}

function updatePointsClient(thisPoints) {
    if (!state.island) {
        if (state.immediate) {
            pointCounter.innerHTML = "בואנה יא גבר ניצחת את כולם".fontcolor("green");
            return;
        }

        pointCounter.innerHTML = "נקודות: "
        if (thisPoints > 0) {
            pointCounter.innerHTML += thisPoints;
        } else if (thisPoints == 0) {
            pointCounter.innerHTML += thisPoints.toString().fontcolor("red");
        } else {
            str = (-thisPoints).toString();
            pointCounter.innerHTML += str.fontcolor("red");
            pointCounter.innerHTML += "-".fontcolor("red");
        }
    } else {
        pointCounter.innerHTML = "אי המתים: מוריד ";

        var swords = 0;
        state.diceValues.forEach(die => {
            if (die == 6) swords++;
        });        

        if (getCardName() == "קברניט")    {
            pointCounter.innerHTML += state.skulls * 200
            pointCounter.innerHTML += " לכוווולם"
        } else if (getCardName() == "הפסקת אש" && swords > 0) {
            pointCounter.innerHTML = "";
            let string = "אי המתים: מוריד ";
            string += state.skulls * 100;
            string += " לכוווולם. ";
            string += "מוריד לך ";
            string += swords * 1000;
            string += " יא אפס";
            pointCounter.innerHTML = string.toString().fontsize(4);
        } else {
            pointCounter.innerHTML += state.skulls * 100;
            pointCounter.innerHTML += " לכוווולם";
        }
    }
}

function store() {
    // turnPoints = calcPoints();
    //myPoints += turnPoints;
    myPoints += state.turnPoints;
    state.points[playerIndex] = myPoints;
    // state.turnPoints = turnPoints
    state.win = state.win || myPoints >= STOP
    socket.emit("updatePoints", state);
    if (state.island) {
        subOthers();
    }
    socket.emit("next");
}

function subOthers() {
    var amount = state.skulls * 100;
    if (getCardName() == "קברניט") amount *= 2;
    socket.emit("subOthers", amount, playerIndex);
}

function markWinner(maxIndex, winnerID, ids) {
    counters.innerHTML = ''
    for (var i = 0; i < state.points.length; i++) {
        var h1 = document.createElement('H1');
        h1.innerHTML = state.points[i];
        h1.classList.add("child")
        if (i == playerIndex) {
            h1.classList.add("myChild");
        }
        if (ids[i] == winnerID) {
            h1.classList.add("winner");
        }
        counters.appendChild(h1)
    }
}

///////////////////////////

// Listen for color changes from the server
socket.on('colorChanged', (color) => {
    document.getElementById('colorDisplay').style.backgroundColor = color;
});

// Listen for updates from the server
socket.on('updateStateSockets', (newState) => {
    // Handle the updated state here
    //console.log('Received updated state:', newState);
    state = newState;
    // There's is a visual bug if the user who plays sorts their dice like this
    updateDiceOnClient(newState.diceValues);
    myPoints = state.points[playerIndex]
    var thisPoints = state.turnPoints;

    updatePointsClient(thisPoints);
    updateCounters(state.points);
    updateCard(state.card);
    
    if (state.turn == playerIndex) {
        addEventListeners();
    } else {
        removeEventListeners();
    }
});

socket.on("updateRedLocked", (redLocked) => {
    const dice = document.querySelectorAll('.die');
    //console.log(redLocked);
    var i = 0;
    dice.forEach(die => {
        if (redLocked[i] == 1) {
            die.classList.add("lockedOther");
        } else {
            die.classList.remove("lockedOther");
        }
        i++;
    })
});

socket.on("newID", (newID, players) => {
    id = newID;
    playerIndex = players;
    console.log("My id:", id);
    console.log("My playerIndex:", playerIndex);
    //myPoints = state.points[playerIndex]
});

socket.on("getSubbedLOL", (amount, shmuck) => {
    if (id == shmuck) return;
    state.points[playerIndex] -= amount;

});

socket.on("notify", (maxIndex, winnerID, ids) => {
    removeButtonEventListeners();
    removeDieEventListeners();

    document.body.style.backgroundColor = "white";

    if (playerIndex == maxIndex) {
        pointCounter.innerHTML = "בואנה יא גבר ניצחת את כולם".fontcolor("green");
    } else {
        pointCounter.innerHTML = "חחחח איזה לוזר הפסדת".fontcolor("red");
    }
    
    markWinner(maxIndex, winnerID, ids);
});

socket.on("restartPower", () => {
    turnBtn.classList.remove("unavailable");
    turnBtn.addEventListener('click', () => {
        start();
        socket.emit('startOver');
    });
});


// Handle color picker changes and send them to the server
// document.getElementById('colorPicker').addEventListener('input', (event) => {
//     const color = event.target.value;
//     //document.getElementById('colorDisplay').style.backgroundColor = color
//     socket.emit('changeColor', color);
// });