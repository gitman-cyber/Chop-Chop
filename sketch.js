// Carase Chopper - Strict Level Progression Version
// p5.js + p5.play

let cursorSprite;
let prevMouse;
let strength = 2;
let explosiveHitLevel = 0;
let swipeSpeedMultiplier = 1;
let money = 0;

let objects = [];
let materials = ["wood", "wood", "wood", "metal", "stone", "obsidian", "diamond", "adamantium"];
let level = 1;
let maxHitsAllowed = 2;
let currentHits = 0;

let shop = {
  strengthCost: 50,
  explosiveCost: 200,
  speedCost: 150,
  megaHitCost: 500
};

function setup() {
  createCanvas(800, 600);
  cursorSprite = createSprite(mouseX, mouseY, 50, 50);
  cursorSprite.shapeColor = color(255, 0, 0);
  prevMouse = createVector(mouseX, mouseY);

  generateObjects();
}

function draw() {
  background(30, 30, 50);

  cursorSprite.position.x = mouseX;
  cursorSprite.position.y = mouseY;

  handleHoverSwipe();
  drawSprites();
  displayUI();

  prevMouse.set(mouseX, mouseY);
}

class Choppable {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.maxHP = getHP(type);
    this.hp = this.maxHP;
    this.sprite = createSprite(x, y, 80, 80);
    this.sprite.shapeColor = getColor(type);
  }

  hit(damage) {
    this.hp -= damage;
    if (this.hp <= 0) {
      this.sprite.remove();
      return true;
    }
    return false;
  }
}

function getHP(type) {
  switch (type) {
    case "wood": return 2;
    case "metal": return 3;
    case "stone": return 4;
    case "obsidian": return 6;
    case "diamond": return 8;
    case "adamantium": return 10;
  }
}

function getColor(type) {
  switch (type) {
    case "wood": return color(139, 69, 19);
    case "metal": return color(192, 192, 192);
    case "stone": return color(128, 128, 128);
    case "obsidian": return color(50, 50, 50);
    case "diamond": return color(0, 255, 255);
    case "adamantium": return color(0, 100, 100);
  }
}

function generateObjects() {
  objects = [];
  let type = materials[min(level-1, materials.length-1)];
  let count = min(level, 3); 
  for (let i = 0; i < count; i++) {
    objects.push(new Choppable(width/2, 150 + i*120, type));
  }

  if(level === 1) maxHitsAllowed = 2;
  else if(level === 2) maxHitsAllowed = 1;
  else if(level === 3) maxHitsAllowed = 3;
  else maxHitsAllowed = 3;
  currentHits = 0;
}

function handleHoverSwipe() {
  let swipeVelocity = (mouseY - prevMouse.y) * swipeSpeedMultiplier;

  if (swipeVelocity > 15) { // fast downward movement
    objects.forEach(obj => {
      if (dist(mouseX, mouseY, obj.x, obj.y) < 50) {
        let damage = strength * map(swipeVelocity, 15, 100, 1, 3);
        if (explosiveHitLevel > 0 && obj.type === "obsidian") damage += explosiveHitLevel * 2;
        let destroyed = obj.hit(damage);
        currentHits++;
        if (destroyed) {
          let reward = obj.maxHP <= 2 ? 100 : obj.maxHP <= 3 ? 200 : obj.maxHP*100;
          if (damage < obj.maxHP) reward = reward / 3;
          money += reward;
        }
      }
    });
  }

  checkLevelProgress();
}

function checkLevelProgress() {
  if(objects.every(o => o.hp <= 0)) {
    if(currentHits <= maxHitsAllowed) {
      level++;
      generateObjects();
    } else {
      alert("Too many hits! Level failed. You stay on this level and get 1/3 money.");
      money = floor(money / 3);
      generateObjects(); // restart same level
    }
  }
}

function mousePressed() {
  // Shop clicks
  if(mouseX > 600 && mouseX < 750 && mouseY > 20 && mouseY < 70) {
    if(money >= shop.strengthCost) { money -= shop.strengthCost; strength += 0.5; shop.strengthCost = floor(shop.strengthCost*1.5); }
  }
  if(mouseX > 600 && mouseX < 750 && mouseY > 100 && mouseY < 150) {
    if(money >= shop.explosiveCost) { money -= shop.explosiveCost; explosiveHitLevel++; shop.explosiveCost = floor(shop.explosiveCost*2); }
  }
  if(mouseX > 600 && mouseX < 750 && mouseY > 180 && mouseY < 230) {
    if(money >= shop.speedCost) { money -= shop.speedCost; swipeSpeedMultiplier += 0.2; shop.speedCost = floor(shop.speedCost*2); }
  }
  if(mouseX > 600 && mouseX < 750 && mouseY > 260 && mouseY < 310) {
    if(money >= shop.megaHitCost) { money -= shop.megaHitCost; strength += 5; shop.megaHitCost = floor(shop.megaHitCost*3); }
  }
}

function displayUI() {
  fill(255);
  textSize(18);
  text("Money: $" + money, 20, 30);
  text("Strength: " + strength, 20, 60);
  text("Level: " + level, 20, 90);
  text("Explosive Hit: " + explosiveHitLevel, 20, 120);
  text("Swipe Speed Multiplier: " + nf(swipeSpeedMultiplier,1,1), 20, 150);
  text("Hits Used: " + currentHits + "/" + maxHitsAllowed, 20, 180);

  fill(0, 200, 0);
  rect(600, 20, 150, 50);
  fill(255);
  textAlign(CENTER, CENTER);
  text("Upgrade Strength\n$" + shop.strengthCost, 675, 45);

  fill(0, 0, 200);
  rect(600, 100, 150, 50);
  fill(255);
  text("Explosive Hit\n$" + shop.explosiveCost, 675, 125);

  fill(200, 100, 0);
  rect(600, 180, 150, 50);
  fill(255);
  text("Speed Up\n$" + shop.speedCost, 675, 205);

  fill(100, 0, 200);
  rect(600, 260, 150, 50);
  fill(255);
  text("Mega Hit\n$" + shop.megaHitCost, 675, 285);
}
