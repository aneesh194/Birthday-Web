window.startLoveTree = function(canvas) {
    if (!canvas) return;
    
    // Check if Jscex is available, wait if not (lazy load issue)
    if (typeof Jscex === 'undefined') {
        setTimeout(function() { window.startLoveTree(canvas) }, 100);
        return;
    }

    var width = canvas.width;
    var height = canvas.height;
    var ctx = canvas.getContext("2d");

    var tree = new Tree(canvas, width, height, {
        seed: {
            x: width / 2 - 20,
            y: height / 2 - 20,
            color: "#ff2a2a",
            scale: 2
        },
        branch: [
            [535, 680, 570, 250, 500, 200, 30, 100, [
                [540, 500, 455, 417, 340, 400, 13, 100, [
                    [450, 435, 434, 430, 394, 395, 2, 40]
                ]],
                [550, 445, 600, 356, 680, 345, 12, 100, [
                    [578, 400, 648, 409, 661, 426, 3, 80]
                ]],
                [539, 281, 537, 248, 534, 217, 3, 40],
                [546, 397, 413, 247, 328, 244, 9, 80, [
                    [427, 286, 383, 253, 371, 205, 2, 40],
                    [498, 345, 435, 315, 395, 330, 4, 60]
                ]],
                [546, 357, 608, 252, 678, 221, 6, 100, [
                    [590, 293, 646, 277, 648, 271, 2, 80]
                ]]
            ]]
        ],
        bloom: {
            num: 700,
            width: 1070,
            height: 680,
        },
        footer: {
            width: width,
            height: 5,
            speed: 10,
        }
    });

    // Remove the text so the seed just drops as a heart shape
    tree.seed.drawText = function() {};

    var seedAnimate = eval(Jscex.compile("async", function () {
        tree.seed.draw();
        
        while (tree.seed.canScale()) {
            tree.seed.scale(0.95);
            $await(Jscex.Async.sleep(10));
        }
        
        while (tree.seed.canMove()) {
            tree.seed.move(0, 2);
            $await(Jscex.Async.sleep(10));
        }
    }));

    var growAnimate = eval(Jscex.compile("async", function () {
        do {
            tree.grow();
            $await(Jscex.Async.sleep(10));
        } while (tree.canGrow());
    }));

    var flowAnimate = eval(Jscex.compile("async", function () {
        do {
            tree.flower(2);
            $await(Jscex.Async.sleep(10));
        } while (tree.canFlower());
    }));

    var runAsync = eval(Jscex.compile("async", function () {
        $await(growAnimate());
        $await(flowAnimate());
    }));

    runAsync().start();
};
