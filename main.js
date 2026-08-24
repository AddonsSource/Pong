(function () {
  // Pong addon for OSINT NET Auditor - registers a single command
  // ("pong:start", bound to the manifest's "Start" button) that mounts a
  // live canvas game into the CS tool card. Nothing runs automatically at
  // boot beyond this registration call itself, per the Community Addon
  // Guidelines - the actual game only starts once the user clicks Start.
  //
  // The declarative tool-card contract (title/text/points/actions) can't
  // render a canvas on its own, so this reaches past it and appends a
  // real <canvas> straight into #v1ToolDetail - a deliberate, documented
  // off-label use of main.js's full DOM access (see OSINT NET Auditor's
  // docs/FUTURE_PLUGIN_SHELL.md, "no arbitrary custom markup" is a
  // limitation of the declarative path only, not of main.js itself).

  function buildGame(container) {
    if (container.querySelector(".pong-wrap")) return; // already running for this tool-card render

    var wrap = document.createElement("div");
    wrap.className = "pong-wrap";
    wrap.style.marginTop = "10px";
    wrap.style.display = "flex";
    wrap.style.flexDirection = "column";
    wrap.style.alignItems = "center";
    wrap.style.gap = "8px";

    var scoreEl = document.createElement("div");
    scoreEl.style.fontFamily = "monospace";
    scoreEl.style.fontSize = "20px";
    scoreEl.style.letterSpacing = "8px";
    scoreEl.textContent = "0 : 0";

    var canvas = document.createElement("canvas");
    canvas.width = 700;
    canvas.height = 420;
    canvas.style.maxWidth = "100%";
    canvas.style.background = "#000";
    canvas.style.border = "1px solid #444";
    canvas.style.cursor = "none";

    var hint = document.createElement("div");
    hint.style.fontSize = "12px";
    hint.style.opacity = "0.7";
    hint.textContent = "Ruch myszką nad planszą steruje Twoją paletką.";

    wrap.appendChild(scoreEl);
    wrap.appendChild(canvas);
    wrap.appendChild(hint);

    var output = container.querySelector("[data-ext-action-output]");
    if (output && output.parentElement === container) {
      container.insertBefore(wrap, output.nextSibling);
    } else {
      container.appendChild(wrap);
    }

    var ctx = canvas.getContext("2d");
    var W = canvas.width;
    var H = canvas.height;
    var PADDLE_W = 10;
    var PADDLE_H = 80;
    var BALL_SIZE = 10;
    var PLAYER_X = 16;
    var CPU_X = W - 16 - PADDLE_W;

    var player = { y: H / 2 - PADDLE_H / 2 };
    var cpu = { y: H / 2 - PADDLE_H / 2, speed: 4.6 };
    var ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, speed: 5.5 };
    var scorePlayer = 0;
    var scoreCpu = 0;

    function resetBall(direction) {
      ball.x = W / 2;
      ball.y = H / 2;
      var angle = Math.random() * 0.6 - 0.3;
      ball.vx = Math.cos(angle) * ball.speed * direction;
      ball.vy = Math.sin(angle) * ball.speed;
    }
    resetBall(Math.random() < 0.5 ? 1 : -1);

    function onMouseMove(event) {
      var rect = canvas.getBoundingClientRect();
      var scaleY = H / rect.height;
      var y = (event.clientY - rect.top) * scaleY;
      player.y = Math.max(0, Math.min(H - PADDLE_H, y - PADDLE_H / 2));
    }
    canvas.addEventListener("mousemove", onMouseMove);

    function overlaps(ax, ay, aw, ah, bx, by, bw, bh) {
      return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
    }

    function updateCpu() {
      var center = cpu.y + PADDLE_H / 2;
      var diff = ball.y - center;
      if (Math.abs(diff) > 4) {
        cpu.y += Math.sign(diff) * Math.min(cpu.speed, Math.abs(diff));
      }
      cpu.y = Math.max(0, Math.min(H - PADDLE_H, cpu.y));
    }

    function update() {
      ball.x += ball.vx;
      ball.y += ball.vy;

      if (ball.y <= 0) {
        ball.y = 0;
        ball.vy *= -1;
      } else if (ball.y >= H - BALL_SIZE) {
        ball.y = H - BALL_SIZE;
        ball.vy *= -1;
      }

      if (ball.vx < 0 && overlaps(ball.x, ball.y, BALL_SIZE, BALL_SIZE, PLAYER_X, player.y, PADDLE_W, PADDLE_H)) {
        ball.x = PLAYER_X + PADDLE_W;
        var hitPlayer = (ball.y + BALL_SIZE / 2 - (player.y + PADDLE_H / 2)) / (PADDLE_H / 2);
        ball.speed = Math.min(ball.speed + 0.3, 12);
        ball.vx = Math.cos(hitPlayer * 0.5) * ball.speed;
        ball.vy = Math.sin(hitPlayer * 0.5) * ball.speed;
      }

      if (ball.vx > 0 && overlaps(ball.x, ball.y, BALL_SIZE, BALL_SIZE, CPU_X, cpu.y, PADDLE_W, PADDLE_H)) {
        ball.x = CPU_X - BALL_SIZE;
        var hitCpu = (ball.y + BALL_SIZE / 2 - (cpu.y + PADDLE_H / 2)) / (PADDLE_H / 2);
        ball.speed = Math.min(ball.speed + 0.3, 12);
        ball.vx = -Math.cos(hitCpu * 0.5) * ball.speed;
        ball.vy = Math.sin(hitCpu * 0.5) * ball.speed;
      }

      if (ball.x < -BALL_SIZE) {
        scoreCpu += 1;
        scoreEl.textContent = scorePlayer + " : " + scoreCpu;
        ball.speed = 5.5;
        resetBall(1);
      } else if (ball.x > W + BALL_SIZE) {
        scorePlayer += 1;
        scoreEl.textContent = scorePlayer + " : " + scoreCpu;
        ball.speed = 5.5;
        resetBall(-1);
      }

      updateCpu();
    }

    function draw() {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#333";
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(W / 2, 0);
      ctx.lineTo(W / 2, H);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#e8e8e8";
      ctx.fillRect(PLAYER_X, player.y, PADDLE_W, PADDLE_H);
      ctx.fillRect(CPU_X, cpu.y, PADDLE_W, PADDLE_H);
      ctx.fillRect(ball.x, ball.y, BALL_SIZE, BALL_SIZE);
    }

    // Stops on its own once the CS tab is switched away from - the shell
    // rebuilds #v1ToolDetail's innerHTML on every tab switch, which
    // detaches this canvas from the document. Checking that each frame
    // (same pattern the app's own tool runtimes use for their own
    // outerHTML-replacement teardown) avoids a leaked animation loop
    // running against a canvas nobody can see anymore.
    function loop() {
      if (!document.body.contains(canvas)) {
        canvas.removeEventListener("mousemove", onMouseMove);
        return;
      }
      update();
      draw();
      requestAnimationFrame(loop);
    }
    loop();
  }

  window.NetReconNewUI = window.NetReconNewUI || {};
  if (window.NetReconNewUI.registerAddonCommands) {
    // Registering the command is still required - wireExtensionToolActions
    // (the shell's own click handler on the Start button) checks
    // commandBus.has() before invoking anything, and shows "Command not
    // available" in the output box if nothing's registered. The actual
    // game-mounting work happens below instead, in a delegated click
    // listener - see why.
    window.NetReconNewUI.registerAddonCommands("pong", {
      "pong:start": function () {
        return "Gra wystartowała - steruj myszką nad planszą.";
      },
    });
  }

  // A detached/floating copy of this tool card (the app's "pop out" ⇄
  // feature) has its own <div class="tool-detail"> but WITHOUT
  // #v1ToolDetail's id - panels-runtime.js's stripIds() deliberately
  // strips every id when cloning a tool's markup into a detached card, to
  // avoid two elements sharing the same id in the live DOM. Command
  // handlers only ever receive `args` (see command-bus-runtime.js), never
  // which DOM element was clicked, so getElementById("v1ToolDetail")
  // above would silently do nothing for a detached card's Start button.
  // A delegated click listener sidesteps that entirely: it reads the
  // REAL clicked element and walks up to whichever ".tool-detail" (both
  // the main one and every detached one carry this class) actually
  // contains it, so Start works the same way regardless of where the
  // card currently lives.
  document.addEventListener("click", function (event) {
    var btn = event.target && event.target.closest ? event.target.closest('[data-ext-action-command="pong:start"]') : null;
    if (!btn) return;
    var container = btn.closest(".tool-detail");
    if (container) buildGame(container);
  });
})();
