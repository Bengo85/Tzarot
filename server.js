const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);

// ADDED 25.12.2026
const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));

//const io = socketIo(server);
const io = socketIo(server, {
    cors: {
      origin: '*',
    },
    //transports: ['websocket'], // Explicitly specify the WebSocket transport
    ipv6Only: false
}
)

var diceValues = []
var state = {
    initialized: false,

    diceValues: diceValues,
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

var ids = []
var players = 0;

const STOP = 500;

// Serve static files from the "public" directory
app.use(express.static('public'));
//app.use(express.static(path.join(__dirname, 'public')));

// Serve the main HTML page
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// Socket.io connection event
io.on('connection', (socket) => {
    console.log('A user connected: ', socket.id);
    state.points.push(0);
    ids.push(socket.id);
    if (state.turn == -1) {
        state.turn = 0;
    }

    socket.emit("newID", socket.id, players++)
    io.emit('updateStateSockets', state);
    io.emit("updateRedLocked", state.lockedDice);

    // Handle UI changes
    socket.on('changeColor', (color) => {
        // Broadcast the color change to all connected clients
        io.emit('colorChanged', color);
    });

    socket.on('updateState', (newState) => {
        console.log("New state:", newState);
        diceValues = newState.diceValues;
        state = newState
        //io.emit("updateStateSockets", newState);
        updateAll();
    });

    socket.on("startOver", () => {
        state.turn = 0;
        state.points = [];
        for (var i = 0; i < players; i++) {
            state.points.push(0)
        }
        console.log(state);
        io.emit("updateStateSockets", state);
    });

    socket.on("updateLocked", (redLockedDice) => {
        state.lockedDice = redLockedDice;
        //console.log("New state:", state);
        io.sockets.emit("updateRedLocked", redLockedDice)
    });

    socket.on("updatePoints", (newState) => {
        state = newState;
        if (state.win && state.stopperID == "") {
            state.winnerID = socket.id;
            state.stopperID = socket.id;
        }
        //io.emit("updateStateSockets", state);
        updateAll();
    })

    socket.on("next", () => {
        state.turn = (state.turn + 1) % players;
        console.log(ids);
        if (ids[state.turn] == state.stopperID) {
            if (findMax() >= STOP) {
                state.gameOver = true;
            } else {
                state.gameOver = false;
                state.win = false;
                state.winnerID = "";
                state.stopperID = "";
            }
        }
        state.initialized = false;
        updateAll();
    });

    socket.on("subOthers", (amount, playerIndex) => {
        for (var i = 0; i < players; i++) {
            if (i == playerIndex) continue;
            state.points[i] -= amount;
        }
        //io.emit("updateStateSockets", state);
        updateAll();
    })

    // Disconnect event
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        removeIndex = ids.indexOf(socket.id);

        if (state.turn == removeIndex) {
            state.initialized = false;
        }

        state.points.splice(removeIndex, 1);
        ids.splice(removeIndex, 1);
        for (var i = 0; i < ids.length; i++) {
            io.to(ids[i]).emit("newID", ids[i], i);
        }
        players--;
        if (state.turn == players) {
            state.turn = 0;
            state.initialized = false;
        }
        //io.emit("updateStateSockets", state);
        updateAll();
    });
});

function updateAll() {
    console.log("State:", state);

    if (!state.gameOver) {
        io.emit("updateStateSockets", state);
    } else {
        var maxIndex = 0
        var winningIndex = ids.indexOf(state.stopperID);
        for (var i = 1; i < players; i++) {
            if (state.points[i] > state.points[maxIndex]) {
                maxIndex = i;
            }
        }
        if (state.points[maxIndex] > state.points[winningIndex]) {
            state.winnerID = ids[maxIndex];
        }
        io.emit("notify", maxIndex, state.winnerID, ids);

        setTimeout(() => {
            console.log("Given power to restart");
        }, 2000)

        resetState();
        io.to(ids[0]).emit("restartPower");
    }
}

function findMax() {
    var maxIndex = 0
        for (var i = 1; i < players; i++) {
            if (state.points[i] > state.points[maxIndex]) {
                maxIndex = i;
            }
        }
    return state.points[maxIndex];
}

function resetState() {
    var oldPoints = state.points
    for (var i = 0; i < oldPoints.length; i++) {
        oldPoints[i] = 0;
    }

    state.initialized = false;
    state.diceValues = [];
    state.lockedDice = [0, 0, 0, 0, 0, 0, 0, 0];
    state.card = -1;
    state.island = false;
    state.noMoreIsland = false;
    state.skulls = 0; 
    state.witch = false;
    state.witchUsed = false;
    state.stormOneReRoll = false;
    state.rolls = 0;
    state.battleWon = 0;
    state.treasureLastCounter = [0, 0, 0, 0, 0, 0];
    state.savedTreasure = [0, 0, 0, 0, 0, 0];
    state.turn = 0;
    state.points = oldPoints;
    state.win = false;
    state.immediate = false;
    state.turnPoints = 0;
    state.winnerID = "";
    state.stopperID = "";
    state.gameOver = false;
}

// Start the server
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0'
server.listen(PORT, HOST, () => {
    // console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Server is running on your local ip at port ${PORT}`);
});