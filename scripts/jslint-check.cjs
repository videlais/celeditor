'use strict';

var childProcess = require('node:child_process');
var path = require('node:path');

var root = process.cwd();
var candidates = ['jest.config.cjs', 'scripts/jslint-check.cjs'];
var files = candidates
    .map(function (file) {
        return path.join(root, file);
    });

if (files.length === 0) {
    console.log('No JavaScript files found for JSLint check.');
    process.exit(0);
}

var binary = path.join(root, 'node_modules', '.bin', 'jslint');
var args = ['--node', '--white', '--indent', '4'].concat(files);
var child = childProcess.spawn(binary, args, {
    stdio: 'inherit',
});

child.on('exit', function (code) {
    process.exit(code === 0 ? 0 : 1);
});
