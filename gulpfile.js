const gulp = require('gulp');
const sass = require('gulp-sass')(require('sass'));
const fileInclude = require('gulp-file-include');
const typescript = require('gulp-typescript');
const sourcemaps = require('gulp-sourcemaps');
const browserSync = require('browser-sync').create();
const clean = require('gulp-clean');
const uglify = require('gulp-uglify');
const cleanCSS = require('gulp-clean-css');
const imagemin = require('gulp-imagemin');
const plumber = require('gulp-plumber');
const notify = require('gulp-notify');
const svgSprite = require('gulp-svg-sprite');

// Paths configuration
const paths = {
  src: {
    html: 'src/html/pages/**/*.html',
    scss: 'src/scss/**/*.scss',
    ts: 'src/ts/**/*.ts',
    images: 'src/images/**/*.{jpg,jpeg,png,gif,webp}',
    svg: 'src/images/**/*.svg',
    assets: 'src/assets/**/*'
  },
  dist: {
    html: 'dist/',
    css: 'dist/css/',
    js: 'dist/js/',
    images: 'dist/images/',
    svg: 'dist/images/',
    assets: 'dist/assets/'
  },
  watch: {
    html: 'src/html/**/*.html', // Watch all HTML files for changes (including components)
    scss: 'src/scss/**/*.scss',
    ts: 'src/ts/**/*.ts',
    images: 'src/images/**/*.{jpg,jpeg,png,gif,webp}',
    svg: 'src/images/**/*.svg',
    assets: 'src/assets/**/*'
  }
};

// TypeScript project configuration
const tsProject = typescript.createProject({
  target: 'ES2018',
  module: 'ES6',
  moduleResolution: 'node',
  lib: ['ES2018', 'DOM'],
  outDir: './dist/js',
  sourceMap: true,
  strict: true,
  esModuleInterop: true,
  skipLibCheck: true,
  forceConsistentCasingInFileNames: true
});

// Error handler
const errorHandler = {
  errorHandler: notify.onError({
    title: 'Gulp Error',
    message: 'Error: <%= error.message %>'
  })
};

// Clean dist folder
gulp.task('clean', () => {
  return gulp.src('dist', { read: false, allowEmpty: true })
    .pipe(clean());
});

// HTML task with file include
gulp.task('html', () => {
  return gulp.src(paths.src.html)
    .pipe(plumber(errorHandler))
    .pipe(fileInclude({
      prefix: '@@',
      basepath: 'src/html/', // Set basepath to src/html so includes work properly
      indent: true
    }))
    .pipe(gulp.dest(paths.dist.html))
    .pipe(browserSync.reload({ stream: true })); 
});

// SCSS compilation
gulp.task('scss', () => {
  return gulp.src(paths.src.scss)
    .pipe(plumber(errorHandler))
  //  .pipe(sourcemaps.init())
    .pipe(sass({
      outputStyle: 'expanded',
      includePaths: ['node_modules']
    }).on('error', sass.logError))
  //  .pipe(sourcemaps.write('./maps'))
    .pipe(gulp.dest(paths.dist.css))
    .pipe(browserSync.stream());
});

// SCSS minified for production
gulp.task('scss:build', () => {
  return gulp.src(paths.src.scss)
    .pipe(plumber(errorHandler))
    .pipe(sass({
      outputStyle: 'compressed',
      includePaths: ['node_modules']
    }).on('error', sass.logError))
    .pipe(cleanCSS({ compatibility: 'ie8' }))
    .pipe(gulp.dest(paths.dist.css));
});

// TypeScript compilation
gulp.task('typescript', () => {
  return gulp.src(paths.src.ts)
    .pipe(plumber(errorHandler))
   // .pipe(sourcemaps.init())
    .pipe(tsProject())
   // .pipe(sourcemaps.write('./maps'))
    .pipe(gulp.dest(paths.dist.js))
    .pipe(browserSync.reload({ stream: true })); 
});

// TypeScript minified for production
gulp.task('typescript:build', () => {
  return gulp.src(paths.src.ts)
    .pipe(plumber(errorHandler))
    .pipe(tsProject())
    .pipe(uglify())
    .pipe(gulp.dest(paths.dist.js));
});

// Images optimization (excluding SVG)
gulp.task('images', () => {
  return gulp.src(paths.src.images)
    .pipe(plumber(errorHandler))
    .pipe(imagemin([
      imagemin.gifsicle({ interlaced: true }),
      imagemin.mozjpeg({ quality: 80, progressive: true }),
      imagemin.optipng({ optimizationLevel: 5 })
    ]))
    .pipe(gulp.dest(paths.dist.images))
    .pipe(browserSync.stream());
});

// SVG optimization
gulp.task('svg', () => {
  return gulp.src(paths.src.svg)
    .pipe(plumber(errorHandler))
    .pipe(imagemin([
      imagemin.svgo({
        plugins: [
          { name: 'removeViewBox', active: false },
          { name: 'cleanupIDs', active: false },
          { name: 'removeTitle', active: false },
          { name: 'removeDesc', active: false }
        ]
      })
    ]))
    .pipe(gulp.dest(paths.dist.svg))
    .pipe(browserSync.stream());
});

// SVG Sprite task
gulp.task('sprite', () => {
  return gulp.src('src/assets/svg/**/*.svg') // source icons
    .pipe(svgSprite({
      mode: {
        symbol: { // Create a single sprite file
          sprite: '../sprite.svg',
          example: false // set true if you want demo HTML generated
        }
      }
    }))
    .pipe(gulp.dest('dist/assets/svg'));
});


// Copy assets
gulp.task('assets', () => {
  return gulp.src(paths.src.assets)
    .pipe(gulp.dest(paths.dist.assets))
    .pipe(browserSync.stream());
});

// Browser Sync
gulp.task('serve', () => {
  browserSync.init({
    server: {
      baseDir: './dist'
    },
    port: 3000,
    open: false
  });
});

// Watch files
gulp.task('watch', () => {
  gulp.watch(paths.watch.html, gulp.series('html'));
  gulp.watch(paths.watch.scss, gulp.series('scss'));
  gulp.watch(paths.watch.ts, gulp.series('typescript'));
  gulp.watch(paths.watch.images, gulp.series('images'));
  gulp.watch(paths.watch.svg, gulp.series('svg'));
  gulp.watch(paths.watch.assets, gulp.series('assets'));
});

// Development tasks
gulp.task('dev', gulp.series(
  'clean',
  gulp.parallel('html', 'scss', 'typescript', 'images', 'svg', 'assets', 'sprite'),
  gulp.parallel('serve', 'watch')
));

// Build tasks
gulp.task('build', gulp.series(
  'clean',
  gulp.parallel('html', 'scss:build', 'typescript:build', 'images', 'svg', 'assets', 'sprite')
));

// Default task
gulp.task('default', gulp.series('dev'));