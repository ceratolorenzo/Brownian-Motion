class Particle {
    constructor(x, y, step, directions, speed) {
        this.x = x;
        this.oldX = x;
        this.y = y;
        this.oldY = y;

        this.step = step;
        this.dir = directions; // 360 / 4 = 90°
        this.speed = speed / 20;
        if (this.speed > 20) {
            this.speed -= 20;
        }

        this.walked = 8;
    }

    update(trail, multiple) {
        for (let i = 0; i < this.speed; i++) {
            this.oldX = this.x;
            this.oldY = this.y;
            // Cambia la direzione in modo casuale ad ogni frame
            let choice = floor(random(this.dir));
            let angle = map(choice, 0, this.dir, 0, 360);
            this.x += this.step * cos(radians(angle));
            this.y += this.step * sin(radians(angle))

            this.render(trail, multiple);

            this.walked += this.step;
        }
    }

    render(trail, multiple) {
        if (trail) {
            stroke(0, (multiple > 1) ? ((multiple > 99) ? 10 : 20) : 50);
            strokeWeight(2);
            strokeCap(SQUARE);
            line(this.oldX, this.oldY, this.x, this.y);
        } else {
            stroke(0, 75);
            strokeWeight(4);
            point(this.x, this.y);
        }
    }
}