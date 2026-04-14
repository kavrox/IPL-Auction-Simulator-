// ==============================
// IPL AUCTION - app.js
// My auction logic! Finally got this working lol
// ==============================

// colors for player avatars based on role
var ROLE_COLORS = {
  'BAT':  { bg: '#e94560', light: '#ff8fa3' },
  'BOWL': { bg: '#0f3460', light: '#4d80b3' },
  'ALL':  { bg: '#16a085', light: '#48c9b0' },
  'WK':   { bg: '#8e44ad', light: '#c39bd3' },
};

// makes an SVG avatar with player initials for the card
function makePlayerAvatar(player) {
  var colors = ROLE_COLORS[player.role] || ROLE_COLORS['BAT'];
  
  // get initials e.g. "Virat Kohli" -> "VK"
  var words = player.name.split(' ');
  var initials = '';
  for (var i = 0; i < Math.min(words.length, 2); i++) {
    initials += words[i][0].toUpperCase();
  }
  
  // build an SVG avatar
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">' +
    '<circle cx="60" cy="60" r="60" fill="' + colors.bg + '"/>' +
    // jersey shape
    '<ellipse cx="60" cy="80" rx="38" ry="28" fill="' + colors.light + '" opacity="0.5"/>' +
    // head circle
    '<circle cx="60" cy="44" r="22" fill="' + colors.light + '"/>' +
    // initials text
    '<text x="60" y="50" text-anchor="middle" dominant-baseline="middle" ' +
      'font-family="Poppins,Arial,sans-serif" font-weight="800" font-size="18" fill="white" opacity="0.9">' +
      initials +
    '</text>' +
    // role badge at bottom
    '<rect x="35" y="96" width="50" height="16" rx="8" fill="white" opacity="0.85"/>' +
    '<text x="60" y="107" text-anchor="middle" dominant-baseline="middle" ' +
      'font-family="Poppins,Arial,sans-serif" font-weight="700" font-size="9" fill="' + colors.bg + '" letter-spacing="1">' +
      player.role +
    '</text>' +
  '</svg>';
  
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// game state - stores everything
var gameState = {
  myName: '',
  myTeam: null,
  myBudget: 0,       // in lakhs
  myBudgetStart: 0,
  mySquad: [],
  rivalTeams: [],
  playerPool: [],
  currentIndex: 0,
  currentPlayer: null,
  currentBid: 0,
  currentBidder: null,  // 'me' or a franchise id
  timerInterval: null,
  timerLeft: 30,
  bidding: false,
};

// convert lakhs to crore display
function showMoney(lakhs) {
  if (lakhs >= 100) {
    var cr = lakhs / 100;
    // round to 1 decimal
    return '₹' + cr.toFixed(1).replace('.0', '') + ' Cr';
  }
  return '₹' + lakhs + 'L';
}

// =========================================
// PAGE SWITCHING
// =========================================
function goToPage(pageId) {
  // hide all pages first
  var pages = document.querySelectorAll('.page');
  for (var i = 0; i < pages.length; i++) {
    pages[i].classList.remove('active');
  }
  document.getElementById(pageId).classList.add('active');
}

// =========================================
// TOAST MESSAGE (little popup at bottom)
// =========================================
var toastTimeout;
function showToast(msg, type) {
  var toast = document.getElementById('toast-msg');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast-msg';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = 'toast show';
  if (type === 'green') toast.className += ' toast-green';
  if (type === 'red') toast.className += ' toast-red';

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(function() {
    toast.classList.remove('show');
  }, 2500);
}

// =========================================
// HOME PAGE BUTTONS
// =========================================
document.getElementById('btn-play').addEventListener('click', function() {
  goToPage('page-setup');
  buildTeamPicker();
});

document.getElementById('btn-howto').addEventListener('click', function() {
  document.getElementById('howto-popup').style.display = 'flex';
});

document.getElementById('close-howto').addEventListener('click', function() {
  document.getElementById('howto-popup').style.display = 'none';
  goToPage('page-setup');
  buildTeamPicker();
});

// =========================================
// SETUP PAGE
// =========================================
document.getElementById('back-home').addEventListener('click', function() {
  goToPage('page-home');
});

// build the team picker grid
function buildTeamPicker() {
  var picker = document.getElementById('team-picker');
  picker.innerHTML = '';
  
  for (var i = 0; i < FRANCHISES.length; i++) {
    var team = FRANCHISES[i];
    
    var chip = document.createElement('div');
    chip.className = 'team-chip';
    chip.dataset.teamId = team.id;
    chip.innerHTML = '' +
      '<span class="tc-emoji">' + team.emoji + '</span>' +
      '<div class="tc-abbr">' + team.abbr + '</div>' +
      '<div class="tc-name">' + team.name + '</div>';
    
    // need closure to capture team
    (function(t, c) {
      c.addEventListener('click', function() {
        // deselect all
        var chips = document.querySelectorAll('.team-chip');
        for (var j = 0; j < chips.length; j++) {
          chips[j].classList.remove('selected');
        }
        c.classList.add('selected');
        gameState.myTeam = t;
      });
    })(team, chip);
    
    picker.appendChild(chip);
  }
}

// budget selector
var budgetChips = document.querySelectorAll('.budget-chip');
for (var i = 0; i < budgetChips.length; i++) {
  budgetChips[i].addEventListener('click', function() {
    // remove active from all
    budgetChips.forEach(function(b) { b.classList.remove('active'); });
    this.classList.add('active');
  });
}

// start auction button
document.getElementById('btn-go').addEventListener('click', function() {
  var name = document.getElementById('manager-name').value.trim();
  if (!name) {
    showToast('Please enter your name!', 'red');
    return;
  }
  if (!gameState.myTeam) {
    showToast('Please pick a team first!', 'red');
    return;
  }
  
  // get chosen budget
  var activeBudgetBtn = document.querySelector('.budget-chip.active');
  var budgetCrore = activeBudgetBtn ? parseInt(activeBudgetBtn.dataset.budget) : 100;

  gameState.myName = name;
  gameState.myBudget = budgetCrore * 100; // store in lakhs (100 Cr = 10000 L)
  gameState.myBudgetStart = gameState.myBudget;
  gameState.mySquad = [];
  
  // set up rival teams (all except mine)
  gameState.rivalTeams = [];
  for (var i = 0; i < FRANCHISES.length; i++) {
    var f = FRANCHISES[i];
    if (f.id !== gameState.myTeam.id) {
      gameState.rivalTeams.push({
        id: f.id,
        name: f.name,
        abbr: f.abbr,
        emoji: f.emoji,
        style: f.style,
        budget: (budgetCrore + Math.floor(Math.random() * 25 - 10)) * 100,
        squad: [],
      });
    }
  }
  
  // shuffle the players for auction order
  gameState.playerPool = shuffleArray([...PLAYERS]);
  gameState.currentIndex = 0;
  
  setupAuctionScreen();
  goToPage('page-auction');
  nextPlayer();
});

// helper: shuffle an array
function shuffleArray(arr) {
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
  }
  return arr;
}

// =========================================
// AUCTION SCREEN SETUP
// =========================================
function setupAuctionScreen() {
  renderRivalsList();
  updateMySquadDisplay();
  updateBudgetDisplay();
  
  // clear bid log
  document.getElementById('bid-log').innerHTML = '<p class="log-empty">Auction starting...</p>';
}

function updateBudgetDisplay() {
  document.getElementById('my-budget-display').textContent = showMoney(gameState.myBudget);
}

function renderRivalsList() {
  var list = document.getElementById('rivals-list');
  list.innerHTML = '';
  
  gameState.rivalTeams.forEach(function(r) {
    var item = document.createElement('div');
    item.className = 'rival-item';
    item.id = 'rival-' + r.id;
    item.innerHTML = '' +
      '<span class="rival-emoji">' + r.emoji + '</span>' +
      '<div class="rival-info">' +
        '<div class="rival-name">' + r.abbr + '</div>' +
        '<div class="rival-budget">Budget: <span class="rival-budget-num">' + showMoney(r.budget) + '</span></div>' +
      '</div>';
    list.appendChild(item);
  });
}

function updateRivalBudget(rivalId) {
  var rival = gameState.rivalTeams.find(function(r) { return r.id === rivalId; });
  var el = document.getElementById('rival-' + rivalId);
  if (el && rival) {
    el.querySelector('.rival-budget-num').textContent = showMoney(rival.budget);
  }
}

function flashRival(rivalId) {
  var el = document.getElementById('rival-' + rivalId);
  if (el) {
    el.classList.add('rival-highlight');
    setTimeout(function() {
      el.classList.remove('rival-highlight');
    }, 800);
  }
}

function updateMySquadDisplay() {
  var list = document.getElementById('squad-list');
  document.getElementById('squad-count').textContent = gameState.mySquad.length;
  
  if (gameState.mySquad.length === 0) {
    list.innerHTML = '<p class="log-empty">No players yet!</p>';
    return;
  }
  
  list.innerHTML = '';
  gameState.mySquad.forEach(function(p) {
    var item = document.createElement('div');
    item.className = 'squad-item';
    
    // try to show photo, fallback to emoji
    // use real photo if available, else SVG avatar
    var photoSrc = p.photo ? p.photo : makePlayerAvatar(p);
    var svgFallback = makePlayerAvatar(p);
    var photoHtml = '<img src="' + photoSrc + '" class="si-bought-photo" alt="' + p.name + '" ' +
      'onerror="this.onerror=null;this.src=\'' + svgFallback + '\'" />';
    
    item.innerHTML = photoHtml +
      '<div class="si-info">' +
        '<div class="si-name">' + p.name + '</div>' +
        '<div class="si-price">' + showMoney(p.soldFor) + ' · ' + p.role + '</div>' +
      '</div>';
    list.appendChild(item);
  });
}

// =========================================
// PLAYER DISPLAY
// =========================================
function showPlayer(player) {
  gameState.currentPlayer = player;
  gameState.currentBid = player.base;
  gameState.currentBidder = null;
  
  // update card
  document.getElementById('pc-role').textContent = player.role;
  document.getElementById('pc-flag').textContent = player.country;
  document.getElementById('pc-name').textContent = player.name;
  document.getElementById('pc-sub').textContent = player.sub;
  document.getElementById('pc-base').textContent = showMoney(player.base);
  
  // stats
  document.getElementById('stat-m').textContent = player.stats.matches;
  document.getElementById('stat-a').textContent = player.stats.avg;
  document.getElementById('stat-s').textContent = player.stats.sr;
  
  // set player photo or SVG avatar!
  var photoEl = document.getElementById('pc-photo');
  var fallbackEl = document.getElementById('pc-emoji-fallback');
  var roleColor = (ROLE_COLORS[player.role] || ROLE_COLORS['BAT']).bg;
  
  if (player.photo) {
    // use the real photo, but fall back to SVG if it fails to load
    photoEl.src = player.photo;
    photoEl.style.display = 'block';
    fallbackEl.style.display = 'none';
    photoEl.style.borderColor = roleColor;
    photoEl.onerror = function() {
      this.src = makePlayerAvatar(player);
      this.onerror = null;
    };
  } else {
    // no photo — use the generated SVG avatar
    photoEl.src = makePlayerAvatar(player);
    photoEl.style.display = 'block';
    fallbackEl.style.display = 'none';
    photoEl.style.borderColor = roleColor;
  }
  
  // update player count
  var total = gameState.playerPool.length;
  document.getElementById('atb-player-count').textContent =
    'Player ' + (gameState.currentIndex + 1) + ' of ' + total;
  
  // animate card
  var card = document.getElementById('player-card');
  card.classList.remove('card-animate');
  void card.offsetWidth; // force reflow for animation restart
  card.classList.add('card-animate');
  
  updateBidAmountDisplay();
}

function updateBidAmountDisplay() {
  // current bid display
  var bidEl = document.getElementById('curr-bid-amt');
  bidEl.textContent = showMoney(gameState.currentBid);
  bidEl.classList.remove('bump-anim');
  void bidEl.offsetWidth;
  bidEl.classList.add('bump-anim');
  
  // who's leading
  var bidderEl = document.getElementById('curr-bidder');
  if (gameState.currentBidder === 'me') {
    bidderEl.textContent = 'You (' + gameState.myTeam.abbr + ') are winning!';
    bidderEl.style.color = '#4ecca3';
  } else if (gameState.currentBidder) {
    var rival = gameState.rivalTeams.find(function(r) { return r.id === gameState.currentBidder; });
    bidderEl.textContent = (rival ? rival.abbr : 'Someone') + ' is leading...';
    bidderEl.style.color = '#ffaa66';
  } else {
    bidderEl.textContent = 'No bids yet - be the first!';
    bidderEl.style.color = 'rgba(255,255,255,0.5)';
  }
  
  // update quick bid labels
  var inc = getIncrement(gameState.currentBid);
  var inc10 = Math.max(inc, Math.ceil(gameState.currentBid * 0.10 / inc) * inc);
  var inc25 = Math.max(inc, Math.ceil(gameState.currentBid * 0.25 / inc) * inc);
  
  document.getElementById('qb-min').textContent = '+' + showMoney(inc);
  document.getElementById('qb-10').textContent  = '+' + showMoney(inc10);
  document.getElementById('qb-25').textContent  = '+' + showMoney(inc25);
  
  document.getElementById('qb-min').dataset.amount = inc;
  document.getElementById('qb-10').dataset.amount  = inc10;
  document.getElementById('qb-25').dataset.amount  = inc25;
}

// how much each bid goes up by (depends on current price)
function getIncrement(amount) {
  if (amount < 100)  return 5;
  if (amount < 500)  return 25;
  if (amount < 1000) return 50;
  return 100;
}

// =========================================
// TIMER
// =========================================
function startTimer(seconds, whenDone) {
  clearInterval(gameState.timerInterval);
  gameState.timerLeft = seconds;
  updateTimerDisplay(seconds, seconds);
  
  gameState.timerInterval = setInterval(function() {
    gameState.timerLeft--;
    updateTimerDisplay(gameState.timerLeft, seconds);
    if (gameState.timerLeft <= 0) {
      clearInterval(gameState.timerInterval);
      whenDone();
    }
  }, 1000);
}

function updateTimerDisplay(left, total) {
  document.getElementById('timer-num').textContent = left;
  
  var circumference = 150.8;
  var offset = circumference * (1 - left / total);
  var fg = document.getElementById('t-fg');
  fg.style.strokeDashoffset = offset;
  
  if (left <= 8) {
    fg.classList.add('t-urgent');
  } else {
    fg.classList.remove('t-urgent');
  }
}

function stopTimer() {
  clearInterval(gameState.timerInterval);
}

// =========================================
// AI RIVAL BIDDING
// =========================================
function triggerAIBids(player) {
  // find rivals who can afford it and want to bid
  var eligible = gameState.rivalTeams.filter(function(r) {
    return r.budget >= player.base && r.squad.length < 11;
  });
  
  eligible.forEach(function(rival) {
    aiRivalMightBid(rival, player);
  });
}

function aiRivalMightBid(rival, player) {
  // personality-based interest level
  var interest = 0.5;
  if (rival.style === 'aggressive') interest = 0.75;
  if (rival.style === 'conservative') interest = 0.35;
  
  // extra interest if they need this type of player
  if (rival.squad.length < 3 && (player.role === 'BAT' || player.role === 'WK')) {
    interest += 0.2;
  }
  if (player.role === 'BOWL') {
    var bowlerCount = rival.squad.filter(function(p) { return p.role === 'BOWL'; }).length;
    if (bowlerCount < 2) interest += 0.15;
  }
  
  // random roll - do they care enough to bid?
  if (Math.random() > interest) return;
  
  // how much will this rival pay max?
  var maxMultiplier = 1.5;
  if (rival.style === 'aggressive') maxMultiplier = 2.0 + Math.random() * 1.5;
  if (rival.style === 'balanced')   maxMultiplier = 1.5 + Math.random() * 1.0;
  if (rival.style === 'conservative') maxMultiplier = 1.2 + Math.random() * 0.5;
  
  var maxPay = Math.min(player.base * maxMultiplier, rival.budget * 0.4);
  
  // schedule bids at random times
  var numBids = Math.floor(Math.random() * 3) + 1;
  for (var i = 0; i < numBids; i++) {
    var delay = 2000 + Math.random() * 20000;
    (function(r, max) {
      setTimeout(function() {
        if (!gameState.bidding) return;
        if (gameState.currentPlayer !== player) return;
        if (gameState.currentBidder === r.id) return; // already winning
        if (r.budget < gameState.currentBid) return;
        
        var nextAmount = gameState.currentBid + getIncrement(gameState.currentBid);
        if (nextAmount > max) return;
        if (nextAmount > r.budget) return;
        
        doRivalBid(r, nextAmount, player);
      }, delay);
    })(rival, maxPay);
  }
}

function doRivalBid(rival, amount, player) {
  if (gameState.currentPlayer !== player || !gameState.bidding) return;
  
  gameState.currentBid = amount;
  gameState.currentBidder = rival.id;
  
  updateBidAmountDisplay();
  flashRival(rival.id);
  
  addLogItem(
    rival.emoji + ' ' + rival.abbr + ' bid',
    player.name + ' — <span class="log-amount">' + showMoney(amount) + '</span>',
    ''
  );
  
  // restart timer (gives everyone a chance to counter)
  stopTimer();
  startTimer(15, function() { playerSold(player); });
}

// =========================================
// BIDDING CONTROL BUTTONS
// =========================================
document.getElementById('qb-min').addEventListener('click', function() {
  var inc = parseInt(this.dataset.amount) || getIncrement(gameState.currentBid);
  placeBid(inc);
});

document.getElementById('qb-10').addEventListener('click', function() {
  var inc = parseInt(this.dataset.amount) || Math.ceil(gameState.currentBid * 0.1);
  placeBid(inc);
});

document.getElementById('qb-25').addEventListener('click', function() {
  var inc = parseInt(this.dataset.amount) || Math.ceil(gameState.currentBid * 0.25);
  placeBid(inc);
});

document.getElementById('btn-bid').addEventListener('click', function() {
  placeBid(getIncrement(gameState.currentBid));
});

document.getElementById('btn-pass').addEventListener('click', function() {
  if (!gameState.bidding) return;
  stopTimer();
  addLogItem('You passed on ' + gameState.currentPlayer.name, '', 'log-pass');
  playerSold(gameState.currentPlayer);
});

function placeBid(increment) {
  if (!gameState.bidding) return;
  
  var newAmount = gameState.currentBid + increment;
  
  if (newAmount > gameState.myBudget) {
    showToast("You don't have enough budget! 💸", 'red');
    return;
  }
  
  gameState.currentBid = newAmount;
  gameState.currentBidder = 'me';
  
  updateBidAmountDisplay();
  
  addLogItem(
    '⭐ You (' + gameState.myTeam.abbr + ') bid',
    gameState.currentPlayer.name + ' — <span class="log-amount">' + showMoney(newAmount) + '</span>',
    'log-you'
  );
  
  showToast('Bid placed: ' + showMoney(newAmount) + ' 🔨', 'green');
  
  // restart countdown
  stopTimer();
  startTimer(15, function() { playerSold(gameState.currentPlayer); });
}

// =========================================
// BID LOG
// =========================================
function addLogItem(teamText, detailText, extraClass) {
  var log = document.getElementById('bid-log');
  
  // remove the empty message if it's there
  var empty = log.querySelector('.log-empty');
  if (empty) empty.remove();
  
  var el = document.createElement('div');
  el.className = 'log-item ' + (extraClass || '');
  el.innerHTML = '<div class="log-team">' + teamText + '</div>' +
    (detailText ? '<div class="log-detail">' + detailText + '</div>' : '');
  
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
}

// =========================================
// SOLD / MOVE ON
// =========================================
function playerSold(player) {
  // guard: only if this player is still current
  if (gameState.currentPlayer !== player) return;
  
  gameState.bidding = false;
  stopTimer();
  
  var soldText = '';
  
  if (gameState.currentBidder === 'me') {
    // I won!
    gameState.myBudget -= gameState.currentBid;
    gameState.mySquad.push(Object.assign({}, player, { soldFor: gameState.currentBid }));
    updateBudgetDisplay();
    updateMySquadDisplay();
    
    soldText = '🎉 SIGNED! ' + player.name + '\n' + showMoney(gameState.currentBid);
    showSoldBanner(soldText, true);
    
    addLogItem(
      '✅ SOLD to You (' + gameState.myTeam.abbr + ')',
      player.name + ' — <span class="log-amount">' + showMoney(gameState.currentBid) + '</span>',
      'log-sold'
    );
    showToast(player.name + ' signed! 🎊', 'green');
    
  } else if (gameState.currentBidder) {
    // A rival won
    var rival = gameState.rivalTeams.find(function(r) { return r.id === gameState.currentBidder; });
    if (rival) {
      rival.budget -= gameState.currentBid;
      rival.squad.push(Object.assign({}, player, { soldFor: gameState.currentBid }));
      updateRivalBudget(rival.id);
      
      soldText = rival.emoji + ' SOLD to ' + rival.abbr;
      showSoldBanner(soldText, false);
      
      addLogItem(
        rival.emoji + ' SOLD to ' + rival.abbr,
        player.name + ' — <span class="log-amount">' + showMoney(gameState.currentBid) + '</span>',
        'log-sold'
      );
    }
  } else {
    // No bids!
    showSoldBanner('❌ Unsold - ' + player.name, false);
    addLogItem('❌ Unsold: ' + player.name, '', 'log-pass');
  }
  
  // go to next player after 2.3 seconds
  setTimeout(function() {
    hideSoldBanner();
    gameState.currentIndex++;
    
    if (gameState.currentIndex >= gameState.playerPool.length || gameState.mySquad.length >= 11) {
      endAuction();
    } else {
      nextPlayer();
    }
  }, 2300);
}

function showSoldBanner(text, isGood) {
  var overlay = document.getElementById('sold-overlay');
  var box = document.getElementById('sold-box-text');
  box.textContent = text;
  box.style.borderTop = isGood ? '5px solid #4ecca3' : '5px solid #e94560';
  overlay.style.display = 'flex';
}

function hideSoldBanner() {
  document.getElementById('sold-overlay').style.display = 'none';
}

// =========================================
// START NEXT PLAYER
// =========================================
function nextPlayer() {
  var player = gameState.playerPool[gameState.currentIndex];
  if (!player) {
    endAuction();
    return;
  }
  
  gameState.bidding = true;
  showPlayer(player);
  
  addLogItem(
    '📢 Up next: ' + player.name,
    'Base price: <span class="log-amount">' + showMoney(player.base) + '</span>',
    ''
  );
  
  // kick off AI bids
  triggerAIBids(player);
  
  // start the 30 second timer
  startTimer(30, function() { playerSold(player); });
}

// =========================================
// END AUCTION - SHOW RESULTS
// =========================================
function endAuction() {
  stopTimer();
  gameState.bidding = false;
  
  // fill in result numbers
  var totalSpent = gameState.myBudgetStart - gameState.myBudget;
  document.getElementById('res-count').textContent = gameState.mySquad.length;
  document.getElementById('res-spent').textContent = showMoney(totalSpent);
  document.getElementById('res-left').textContent = showMoney(gameState.myBudget);
  document.getElementById('res-team-name').textContent =
    gameState.myTeam.abbr + ' · Manager: ' + gameState.myName;
  
  // build final squad grid
  var grid = document.getElementById('final-team-grid');
  grid.innerHTML = '';
  
  gameState.mySquad.forEach(function(p) {
    var card = document.createElement('div');
    card.className = 'ftg-card';
    
    var photoHtml = '<img src="' + makePlayerAvatar(p) + '" class="ftg-photo" alt="' + p.name + '" />';
    
    card.innerHTML = photoHtml +
      '<div class="ftg-name">' + p.name + '</div>' +
      '<div class="ftg-role">' + p.role + '</div>' +
      '<div class="ftg-price">' + showMoney(p.soldFor) + '</div>';
    
    grid.appendChild(card);
  });
  
  // short delay then switch to results page
  setTimeout(function() {
    goToPage('page-results');
  }, 700);
}

// =========================================
// PLAY AGAIN BUTTON
// =========================================
document.getElementById('btn-again').addEventListener('click', function() {
  // reset state
  gameState.myTeam = null;
  gameState.mySquad = [];
  gameState.rivalTeams = [];
  gameState.playerPool = [];
  gameState.currentIndex = 0;
  
  // reset form
  document.getElementById('manager-name').value = '';
  var chips = document.querySelectorAll('.team-chip');
  chips.forEach(function(c) { c.classList.remove('selected'); });
  
  // reset budget chips
  var budgetChipsAll = document.querySelectorAll('.budget-chip');
  budgetChipsAll.forEach(function(b, idx) {
    b.classList.toggle('active', idx === 0);
  });
  
  goToPage('page-home');
});
