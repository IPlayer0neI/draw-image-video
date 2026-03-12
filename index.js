import ffmpeg from "fluent-ffmpeg";
import { performance } from 'node:perf_hooks';
import PrintTextInImage from "print-copypasta-image"
import { exec } from "child_process"

ffmpeg.setFfmpegPath("C:\\programas-externos\\ffmpeg-2026-02-09-git-9bfa1635ae-full_build\\bin\\ffmpeg.exe");
ffmpeg.setFfprobePath("C:\\programas-externos\\ffmpeg-2026-02-09-git-9bfa1635ae-full_build\\bin\\ffprobe.exe");

function promisedFfmpeg(chain) {
  const start = performance.now();
  return new Promise(function (resolve, reject) {
    chain
      .on("end", () => resolve())
      .on('error', (err) => {
        console.log(err)
        reject(err)
      })
      .on("end", function () {
        exec('powershell -c "[console]::beep(1000,2000)"');
        const end = performance.now();
        console.log(`FFmpeg levou ${((end - start) / 1000).toFixed(2)}s`);
      })
      .run();
  })
}

function promisedFfmprobe(path) {
  return new Promise(function (resolve, reject) {
    ffmpeg.ffprobe(path, (err, metadata) => {
      if (err) return reject(err);

      resolve(metadata);
    });
  })
}

function CopypastaVideoEditor(path, safedir) {
  this.path = path;
  this.safedir = safedir ? safedir + "/" : "";
  this.metadata = {};

  this.getMetadata = async function () {
    this.metadata = await promisedFfmprobe(this.path);
  }

  this.cutVideo = function (start, seconds, outputpath) {
    return promisedFfmpeg(
      ffmpeg(this.path)
        .inputOptions(`-ss ${start}`)
        .outputOptions(`-t ${seconds}`)
        .outputOptions('-c copy')
        .save(outputpath)
    )
  }

  this.randomStart = function (seconds) {
    return Math.floor(Math.random() * (this.metadata.format.duration - seconds))
  }

  this.resize = function (height, outputpath) {
    return promisedFfmpeg(
      ffmpeg(this.path)
        .videoFilters({
          filter: 'scale',
          options: {
            w: -2,
            h: height
          }
        })
        .outputOptions([
          '-c:v libx264',
          '-preset ultrafast',
          '-crf 23',
          '-c:a copy',
          '-threads 0'
        ])
        .output(outputpath)
    )
  }

  this.cropVertical = function (outputpath) {
    return promisedFfmpeg(
      ffmpeg(this.path)
        .videoFilters([
          {
            filter: 'crop',
            options: {
              w: 'ih*9/16',
              h: 'ih',
              x: '(iw-ih*9/16)/2',
              y: 0
            }
          }
        ])
        .outputOptions([
          '-c:v libx264',
          '-preset ultrafast',
          '-crf 23',
          '-tune zerolatency',
          '-pix_fmt yuv420p',
          '-c:a copy',
          '-threads 0'
        ])
        .output(outputpath)
    )
  }

  this.overlayCenter = function (img, outputpath) {
    return promisedFfmpeg(
      ffmpeg(this.path)
        .input(img)
        .complexFilter([
          {
            filter: 'overlay',
            options: {
              x: '(W-w)/2',
              y: '(H-h)/2'
            }
          }
        ])
        .outputOptions([
          '-c:v libx264',
          '-preset ultrafast',
          '-c:a copy'
        ])
        .output(outputpath)
    )
  }

  this.cutAudio = function (outputpath) {
    return promisedFfmpeg(
      ffmpeg(this.path)
        .noAudio()
        .videoCodec('copy')
        .save(outputpath)
    )
  }

  this.generatePath = function (outputpath) {
    return `${outputpath}/video-${Date.now()}.mp4`;
  }
}

// const editor = new CopypastaVideoEditor("outcrop\\video-1772086572201.mp4")
// editor.cutVideo(0, 10, editor.generatePath("outcut"))

// const editor = new CopypastaVideoEditor("test720.mp4")
// editor.cropVertical(editor.generatePath("outcrop"))

// const editor = new CopypastaVideoEditor("test489Crop.mp4")
// await editor.getMetadata()
// const video = editor.metadata.streams.find(s => s.codec_type === 'video');

// const editor = new CopypastaVideoEditor("outcut\\video-1772088492163.mp4")
// await editor.getMetadata()
// const video = editor.metadata.streams.find(s => s.codec_type === 'video');

// const printer = new PrintTextInImage("./lgbtcat.jpg", "opameubom")
// await printer.createImage()
// printer.drawMultilineText({
//   xCenter: true,
//   yCenter: true
// })

// const resizedPrinter = new PrintTextInImage("", "");
// resizedPrinter.createResizedImage(printer, video.width, video.height)
// const outpath = await resizedPrinter.saveImage(resizedPrinter.generatePath("outimage"))

// editor.overlayCenter(outpath, editor.generatePath("outvideo"))