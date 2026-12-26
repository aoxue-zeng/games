/* Includes ws
Copyright (c) 2011 Einar Otto Stangvik <einaros@gmail.com>
Copyright (c) 2013 Arnout Kazemier and contributors
Copyright (c) 2016 Luigi Pinca and contributors

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

*/
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/ws/lib/constants.js
var require_constants = __commonJS({
  "node_modules/ws/lib/constants.js"(exports2, module2) {
    "use strict";
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"];
    var hasBlob = typeof Blob !== "undefined";
    if (hasBlob) BINARY_TYPES.push("blob");
    module2.exports = {
      BINARY_TYPES,
      CLOSE_TIMEOUT: 3e4,
      EMPTY_BUFFER: Buffer.alloc(0),
      GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
      hasBlob,
      kForOnEventAttribute: Symbol("kIsForOnEventAttribute"),
      kListener: Symbol("kListener"),
      kStatusCode: Symbol("status-code"),
      kWebSocket: Symbol("websocket"),
      NOOP: () => {
      }
    };
  }
});

// node_modules/ws/lib/buffer-util.js
var require_buffer_util = __commonJS({
  "node_modules/ws/lib/buffer-util.js"(exports2, module2) {
    "use strict";
    var { websocketMask, websocketUnmask } = require("http");
    var {
      types: { isAnyArrayBuffer }
    } = require("util");
    var { EMPTY_BUFFER } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    function concat(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) return list[0];
      const target = Buffer.allocUnsafe(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function _mask(source, mask, output, offset, length) {
      for (let i = 0; i < length; i++) {
        output[offset + i] = source[i] ^ mask[i & 3];
      }
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++) {
        buffer[i] ^= mask[i & 3];
      }
    }
    function toArrayBuffer(buf) {
      if (buf.length === buf.buffer.byteLength) {
        return buf.buffer;
      }
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      toBuffer.readOnly = true;
      if (Buffer.isBuffer(data)) return data;
      let buf;
      if (isAnyArrayBuffer(data)) {
        buf = new FastBuffer(data);
      } else if (ArrayBuffer.isView(data)) {
        buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
      } else {
        buf = Buffer.from(data);
        toBuffer.readOnly = false;
      }
      return buf;
    }
    module2.exports = {
      concat,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (websocketMask) {
      module2.exports.mask = function(source, mask, output, offset, length) {
        if (length < 24) _mask(source, mask, output, offset, length);
        else websocketMask(source, mask, output, offset, length);
      };
      module2.exports.unmask = function(buffer, mask) {
        if (buffer.length < 24) _unmask(buffer, mask);
        else websocketUnmask(buffer, mask);
      };
    } else if (false) {
      try {
        const bufferUtil = null;
        module2.exports.mask = function(source, mask, output, offset, length) {
          if (length < 48) _mask(source, mask, output, offset, length);
          else bufferUtil.mask(source, mask, output, offset, length);
        };
        module2.exports.unmask = function(buffer, mask) {
          if (buffer.length < 32) _unmask(buffer, mask);
          else bufferUtil.unmask(buffer, mask);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "node_modules/ws/lib/limiter.js"(exports2, module2) {
    "use strict";
    var kDone = Symbol("kDone");
    var kRun = Symbol("kRun");
    var Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--;
          this[kRun]();
        };
        this.concurrency = concurrency || Infinity;
        this.jobs = [];
        this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job);
        this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending === this.concurrency) return;
        if (this.jobs.length) {
          const job = this.jobs.shift();
          this.pending++;
          job(this[kDone]);
        }
      }
    };
    module2.exports = Limiter;
  }
});

// node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = __commonJS({
  "node_modules/ws/lib/permessage-deflate.js"(exports2, module2) {
    "use strict";
    var zlib = require("zlib");
    var bufferUtil = require_buffer_util();
    var Limiter = require_limiter();
    var { kStatusCode } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    var TRAILER = Buffer.from([0, 0, 255, 255]);
    var kPerMessageDeflate = Symbol("permessage-deflate");
    var kTotalLength = Symbol("total-length");
    var kCallback = Symbol("callback");
    var kBuffers = Symbol("buffers");
    var kError = Symbol("error");
    var windowBitsRegex = /^(?:[89]|1[0-5])$/;
    var zlibLimiter;
    var PerMessageDeflate = class {
      /**
       * Creates a PerMessageDeflate instance.
       *
       * @param {Object} [options] Configuration options
       * @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
       *     for, or request, a custom client window size
       * @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
       *     acknowledge disabling of client context takeover
       * @param {Number} [options.concurrencyLimit=10] The number of concurrent
       *     calls to zlib
       * @param {Boolean} [options.isServer=false] Create the instance in either
       *     server or client mode
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
       *     use of a custom server window size
       * @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
       *     disabling of server context takeover
       * @param {Number} [options.threshold=1024] Size (in bytes) below which
       *     messages should not be compressed if context takeover is disabled
       * @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
       *     deflate
       * @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
       *     inflate
       */
      constructor(options) {
        this._options = options || {};
        this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
        this._maxPayload = this._options.maxPayload | 0;
        this._isServer = !!this._options.isServer;
        this._deflate = null;
        this._inflate = null;
        this.params = null;
        if (!zlibLimiter) {
          const concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
          zlibLimiter = new Limiter(concurrency);
        }
      }
      /**
       * @type {String}
       */
      static get extensionName() {
        return "permessage-deflate";
      }
      /**
       * Create an extension negotiation offer.
       *
       * @return {Object} Extension parameters
       * @public
       */
      offer() {
        const params = {};
        if (this._options.serverNoContextTakeover) {
          params.server_no_context_takeover = true;
        }
        if (this._options.clientNoContextTakeover) {
          params.client_no_context_takeover = true;
        }
        if (this._options.serverMaxWindowBits) {
          params.server_max_window_bits = this._options.serverMaxWindowBits;
        }
        if (this._options.clientMaxWindowBits) {
          params.client_max_window_bits = this._options.clientMaxWindowBits;
        } else if (this._options.clientMaxWindowBits == null) {
          params.client_max_window_bits = true;
        }
        return params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        configurations = this.normalizeParams(configurations);
        this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
        return this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate) {
          this._inflate.close();
          this._inflate = null;
        }
        if (this._deflate) {
          const callback = this._deflate[kCallback];
          this._deflate.close();
          this._deflate = null;
          if (callback) {
            callback(
              new Error(
                "The deflate stream was closed while data was being processed"
              )
            );
          }
        }
      }
      /**
       *  Accept an extension negotiation offer.
       *
       * @param {Array} offers The extension negotiation offers
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsServer(offers) {
        const opts = this._options;
        const accepted = offers.find((params) => {
          if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && (typeof params.client_max_window_bits === "number" ? opts.clientMaxWindowBits > params.client_max_window_bits : !params.client_max_window_bits)) {
            return false;
          }
          return true;
        });
        if (!accepted) {
          throw new Error("None of the extension offers can be accepted");
        }
        if (opts.serverNoContextTakeover) {
          accepted.server_no_context_takeover = true;
        }
        if (opts.clientNoContextTakeover) {
          accepted.client_no_context_takeover = true;
        }
        if (typeof opts.serverMaxWindowBits === "number") {
          accepted.server_max_window_bits = opts.serverMaxWindowBits;
        }
        if (typeof opts.clientMaxWindowBits === "number") {
          accepted.client_max_window_bits = opts.clientMaxWindowBits;
        } else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) {
          delete accepted.client_max_window_bits;
        }
        return accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        const params = response[0];
        if (this._options.clientNoContextTakeover === false && params.client_no_context_takeover) {
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        }
        if (!params.client_max_window_bits) {
          if (typeof this._options.clientMaxWindowBits === "number") {
            params.client_max_window_bits = this._options.clientMaxWindowBits;
          }
        } else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) {
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        }
        return params;
      }
      /**
       * Normalize parameters.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Array} The offers/response with normalized parameters
       * @private
       */
      normalizeParams(configurations) {
        configurations.forEach((params) => {
          Object.keys(params).forEach((key) => {
            let value = params[key];
            if (value.length > 1) {
              throw new Error(`Parameter "${key}" must have only a single value`);
            }
            value = value[0];
            if (key === "client_max_window_bits") {
              if (value !== true) {
                if (!windowBitsRegex.test(value)) {
                  throw new TypeError(
                    `Invalid value for parameter "${key}": ${value}`
                  );
                }
                value = +value;
              } else if (!this._isServer) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else if (key === "server_max_window_bits") {
              if (!windowBitsRegex.test(value)) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
              value = +value;
            } else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
              if (value !== true) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else {
              throw new Error(`Unknown parameter "${key}"`);
            }
            params[key] = value;
          });
        });
        return configurations;
      }
      /**
       * Decompress data. Concurrency limited.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      decompress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._decompress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Compress data. Concurrency limited.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      compress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._compress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Decompress data.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _decompress(data, fin, callback) {
        const endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._inflate = zlib.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          });
          this._inflate[kPerMessageDeflate] = this;
          this._inflate[kTotalLength] = 0;
          this._inflate[kBuffers] = [];
          this._inflate.on("error", inflateOnError);
          this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback;
        this._inflate.write(data);
        if (fin) this._inflate.write(TRAILER);
        this._inflate.flush(() => {
          const err = this._inflate[kError];
          if (err) {
            this._inflate.close();
            this._inflate = null;
            callback(err);
            return;
          }
          const data2 = bufferUtil.concat(
            this._inflate[kBuffers],
            this._inflate[kTotalLength]
          );
          if (this._inflate._readableState.endEmitted) {
            this._inflate.close();
            this._inflate = null;
          } else {
            this._inflate[kTotalLength] = 0;
            this._inflate[kBuffers] = [];
            if (fin && this.params[`${endpoint}_no_context_takeover`]) {
              this._inflate.reset();
            }
          }
          callback(null, data2);
        });
      }
      /**
       * Compress data.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _compress(data, fin, callback) {
        const endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._deflate = zlib.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          });
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback;
        this._deflate.write(data);
        this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
          if (!this._deflate) {
            return;
          }
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          if (fin) {
            data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4);
          }
          this._deflate[kCallback] = null;
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          if (fin && this.params[`${endpoint}_no_context_takeover`]) {
            this._deflate.reset();
          }
          callback(null, data2);
        });
      }
    };
    module2.exports = PerMessageDeflate;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk);
      this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      this[kTotalLength] += chunk.length;
      if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this[kError] = new RangeError("Max payload size exceeded");
      this[kError].code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
      this[kError][kStatusCode] = 1009;
      this.removeListener("data", inflateOnData);
      this.reset();
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null;
      if (this[kError]) {
        this[kCallback](this[kError]);
        return;
      }
      err[kStatusCode] = 1007;
      this[kCallback](err);
    }
  }
});

// node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "node_modules/ws/lib/validation.js"(exports2, module2) {
    "use strict";
    var { isUtf8 } = require("buffer");
    var { hasBlob } = require_constants();
    var tokenChars = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 0 - 15
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 16 - 31
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      // 32 - 47
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      // 48 - 63
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 64 - 79
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      // 80 - 95
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 96 - 111
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0
      // 112 - 127
    ];
    function isValidStatusCode(code) {
      return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
    }
    function _isValidUTF8(buf) {
      const len = buf.length;
      let i = 0;
      while (i < len) {
        if ((buf[i] & 128) === 0) {
          i++;
        } else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) {
            return false;
          }
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160) {
            return false;
          }
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) {
            return false;
          }
          i += 4;
        } else {
          return false;
        }
      }
      return true;
    }
    function isBlob(value) {
      return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module2.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8) {
      module2.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    } else if (false) {
      try {
        const isValidUTF8 = null;
        module2.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "node_modules/ws/lib/receiver.js"(exports2, module2) {
    "use strict";
    var { Writable } = require("stream");
    var PerMessageDeflate = require_permessage_deflate();
    var {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants();
    var { concat, toArrayBuffer, unmask } = require_buffer_util();
    var { isValidStatusCode, isValidUTF8 } = require_validation();
    var FastBuffer = Buffer[Symbol.species];
    var GET_INFO = 0;
    var GET_PAYLOAD_LENGTH_16 = 1;
    var GET_PAYLOAD_LENGTH_64 = 2;
    var GET_MASK = 3;
    var GET_DATA = 4;
    var INFLATING = 5;
    var DEFER_EVENT = 6;
    var Receiver = class extends Writable {
      /**
       * Creates a Receiver instance.
       *
       * @param {Object} [options] Options object
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {String} [options.binaryType=nodebuffer] The type for binary data
       * @param {Object} [options.extensions] An object containing the negotiated
       *     extensions
       * @param {Boolean} [options.isServer=false] Specifies whether to operate in
       *     client or server mode
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       */
      constructor(options = {}) {
        super();
        this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
        this._binaryType = options.binaryType || BINARY_TYPES[0];
        this._extensions = options.extensions || {};
        this._isServer = !!options.isServer;
        this._maxBufferedChunks = options.maxBufferedChunks | 0;
        this._maxFragments = options.maxFragments | 0;
        this._maxPayload = options.maxPayload | 0;
        this._skipUTF8Validation = !!options.skipUTF8Validation;
        this[kWebSocket] = void 0;
        this._bufferedBytes = 0;
        this._buffers = [];
        this._compressed = false;
        this._payloadLength = 0;
        this._mask = void 0;
        this._fragmented = 0;
        this._masked = false;
        this._fin = false;
        this._opcode = 0;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._numFragments = 0;
        this._fragments = [];
        this._errored = false;
        this._loop = false;
        this._state = GET_INFO;
      }
      /**
       * Implements `Writable.prototype._write()`.
       *
       * @param {Buffer} chunk The chunk of data to write
       * @param {String} encoding The character encoding of `chunk`
       * @param {Function} cb Callback
       * @private
       */
      _write(chunk, encoding, cb) {
        if (this._opcode === 8 && this._state == GET_INFO) return cb();
        if (this._maxBufferedChunks > 0 && this._buffers.length >= this._maxBufferedChunks) {
          cb(
            this.createError(
              RangeError,
              "Too many buffered chunks",
              false,
              1008,
              "WS_ERR_TOO_MANY_BUFFERED_PARTS"
            )
          );
          return;
        }
        this._bufferedBytes += chunk.length;
        this._buffers.push(chunk);
        this.startLoop(cb);
      }
      /**
       * Consumes `n` bytes from the buffered data.
       *
       * @param {Number} n The number of bytes to consume
       * @return {Buffer} The consumed bytes
       * @private
       */
      consume(n) {
        this._bufferedBytes -= n;
        if (n === this._buffers[0].length) return this._buffers.shift();
        if (n < this._buffers[0].length) {
          const buf = this._buffers[0];
          this._buffers[0] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + n,
            buf.length - n
          );
          return new FastBuffer(buf.buffer, buf.byteOffset, n);
        }
        const dst = Buffer.allocUnsafe(n);
        do {
          const buf = this._buffers[0];
          const offset = dst.length - n;
          if (n >= buf.length) {
            dst.set(this._buffers.shift(), offset);
          } else {
            dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset);
            this._buffers[0] = new FastBuffer(
              buf.buffer,
              buf.byteOffset + n,
              buf.length - n
            );
          }
          n -= buf.length;
        } while (n > 0);
        return dst;
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = true;
        do {
          switch (this._state) {
            case GET_INFO:
              this.getInfo(cb);
              break;
            case GET_PAYLOAD_LENGTH_16:
              this.getPayloadLength16(cb);
              break;
            case GET_PAYLOAD_LENGTH_64:
              this.getPayloadLength64(cb);
              break;
            case GET_MASK:
              this.getMask();
              break;
            case GET_DATA:
              this.getData(cb);
              break;
            case INFLATING:
            case DEFER_EVENT:
              this._loop = false;
              return;
          }
        } while (this._loop);
        if (!this._errored) cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        let buf = this._buffers[0];
        if (buf.length > 2) {
          this._bufferedBytes -= 2;
          this._buffers[0] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + 2,
            buf.length - 2
          );
        } else {
          buf = this.consume(2);
        }
        if ((buf[0] & 48) !== 0) {
          const error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        const compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate.extensionName]) {
          const error = this.createError(
            RangeError,
            "RSV1 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        this._fin = (buf[0] & 128) === 128;
        this._opcode = buf[0] & 15;
        this._payloadLength = buf[1] & 127;
        if (this._opcode === 0) {
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            const error = this.createError(
              RangeError,
              "invalid opcode 0",
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            const error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            const error = this.createError(
              RangeError,
              "FIN must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            const error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              true,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          const error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            true,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
        this._masked = (buf[1] & 128) === 128;
        if (this._isServer) {
          if (!this._masked) {
            const error = this.createError(
              RangeError,
              "MASK must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          const error = this.createError(
            RangeError,
            "MASK must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
        else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
        else this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0);
        this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = false;
          return;
        }
        const buf = this.consume(8);
        const num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 53 - 32) - 1) {
          const error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            false,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
        this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8) {
          this._totalPayloadLength += this._payloadLength;
          if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
            const error = this.createError(
              RangeError,
              "Max payload size exceeded",
              false,
              1009,
              "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
            );
            cb(error);
            return;
          }
        }
        if (this._masked) this._state = GET_MASK;
        else this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = false;
          return;
        }
        this._mask = this.consume(4);
        this._state = GET_DATA;
      }
      /**
       * Reads data bytes.
       *
       * @param {Function} cb Callback
       * @private
       */
      getData(cb) {
        let data = EMPTY_BUFFER;
        if (this._payloadLength) {
          if (this._bufferedBytes < this._payloadLength) {
            this._loop = false;
            return;
          }
          data = this.consume(this._payloadLength);
          if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) {
            unmask(data, this._mask);
          }
        }
        this._mask = void 0;
        if (this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._maxFragments > 0 && ++this._numFragments > this._maxFragments) {
          const error = this.createError(
            RangeError,
            "Too many message fragments",
            false,
            1008,
            "WS_ERR_TOO_MANY_BUFFERED_PARTS"
          );
          cb(error);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING;
          this.decompress(data, cb);
          return;
        }
        if (data.length) {
          this._messageLength = this._totalPayloadLength;
          this._fragments.push(data);
        }
        this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
        perMessageDeflate.decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            this._messageLength += buf.length;
            if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
              const error = this.createError(
                RangeError,
                "Max payload size exceeded",
                false,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb);
          if (this._state === GET_INFO) this.startLoop(cb);
        });
      }
      /**
       * Handles a data message.
       *
       * @param {Function} cb Callback
       * @private
       */
      dataMessage(cb) {
        if (!this._fin) {
          this._state = GET_INFO;
          return;
        }
        const messageLength = this._messageLength;
        const fragments = this._fragments;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragmented = 0;
        this._numFragments = 0;
        this._fragments = [];
        if (this._opcode === 2) {
          let data;
          if (this._binaryType === "nodebuffer") {
            data = concat(fragments, messageLength);
          } else if (this._binaryType === "arraybuffer") {
            data = toArrayBuffer(concat(fragments, messageLength));
          } else if (this._binaryType === "blob") {
            data = new Blob(fragments);
          } else {
            data = fragments;
          }
          if (this._allowSynchronousEvents) {
            this.emit("message", data, true);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", data, true);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        } else {
          const buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            const error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              true,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          if (this._state === INFLATING || this._allowSynchronousEvents) {
            this.emit("message", buf, false);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", buf, false);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        }
      }
      /**
       * Handles a control message.
       *
       * @param {Buffer} data Data to handle
       * @return {(Error|RangeError|undefined)} A possible error
       * @private
       */
      controlMessage(data, cb) {
        if (this._opcode === 8) {
          if (data.length === 0) {
            this._loop = false;
            this.emit("conclude", 1005, EMPTY_BUFFER);
            this.end();
          } else {
            const code = data.readUInt16BE(0);
            if (!isValidStatusCode(code)) {
              const error = this.createError(
                RangeError,
                `invalid status code ${code}`,
                true,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            const buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              const error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                true,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = false;
            this.emit("conclude", code, buf);
            this.end();
          }
          this._state = GET_INFO;
          return;
        }
        if (this._allowSynchronousEvents) {
          this.emit(this._opcode === 9 ? "ping" : "pong", data);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit(this._opcode === 9 ? "ping" : "pong", data);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      }
      /**
       * Builds an error object.
       *
       * @param {function(new:Error|RangeError)} ErrorCtor The error constructor
       * @param {String} message The error message
       * @param {Boolean} prefix Specifies whether or not to add a default prefix to
       *     `message`
       * @param {Number} statusCode The status code
       * @param {String} errorCode The exposed error code
       * @return {(Error|RangeError)} The error
       * @private
       */
      createError(ErrorCtor, message, prefix, statusCode, errorCode) {
        this._loop = false;
        this._errored = true;
        const err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message}` : message
        );
        Error.captureStackTrace(err, this.createError);
        err.code = errorCode;
        err[kStatusCode] = statusCode;
        return err;
      }
    };
    module2.exports = Receiver;
  }
});

// node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "node_modules/ws/lib/sender.js"(exports2, module2) {
    "use strict";
    var { Duplex } = require("stream");
    var { randomFillSync } = require("crypto");
    var {
      types: { isUint8Array }
    } = require("util");
    var PerMessageDeflate = require_permessage_deflate();
    var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
    var { isBlob, isValidStatusCode } = require_validation();
    var { mask: applyMask, toBuffer } = require_buffer_util();
    var kByteLength = Symbol("kByteLength");
    var maskBuffer = Buffer.alloc(4);
    var RANDOM_POOL_SIZE = 8 * 1024;
    var randomPool;
    var randomPoolPointer = RANDOM_POOL_SIZE;
    var DEFAULT = 0;
    var DEFLATING = 1;
    var GET_BLOB_DATA = 2;
    var Sender = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {};
        if (generateMask) {
          this._generateMask = generateMask;
          this._maskBuffer = Buffer.alloc(4);
        }
        this._socket = socket;
        this._firstFragment = true;
        this._compress = false;
        this._bufferedBytes = 0;
        this._queue = [];
        this._state = DEFAULT;
        this.onerror = NOOP;
        this[kWebSocket] = void 0;
      }
      /**
       * Frames a piece of data according to the HyBi WebSocket protocol.
       *
       * @param {(Buffer|String)} data The data to frame
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @return {(Buffer|String)[]} The framed data
       * @public
       */
      static frame(data, options) {
        let mask;
        let merge = false;
        let offset = 2;
        let skipMasking = false;
        if (options.mask) {
          mask = options.maskBuffer || maskBuffer;
          if (options.generateMask) {
            options.generateMask(mask);
          } else {
            if (randomPoolPointer === RANDOM_POOL_SIZE) {
              if (randomPool === void 0) {
                randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
              }
              randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
              randomPoolPointer = 0;
            }
            mask[0] = randomPool[randomPoolPointer++];
            mask[1] = randomPool[randomPoolPointer++];
            mask[2] = randomPool[randomPoolPointer++];
            mask[3] = randomPool[randomPoolPointer++];
          }
          skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
          offset = 6;
        }
        let dataLength;
        if (typeof data === "string") {
          if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) {
            dataLength = options[kByteLength];
          } else {
            data = Buffer.from(data);
            dataLength = data.length;
          }
        } else {
          dataLength = data.length;
          merge = options.mask && options.readOnly && !skipMasking;
        }
        let payloadLength = dataLength;
        if (dataLength >= 65536) {
          offset += 8;
          payloadLength = 127;
        } else if (dataLength > 125) {
          offset += 2;
          payloadLength = 126;
        }
        const target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
        target[0] = options.fin ? options.opcode | 128 : options.opcode;
        if (options.rsv1) target[0] |= 64;
        target[1] = payloadLength;
        if (payloadLength === 126) {
          target.writeUInt16BE(dataLength, 2);
        } else if (payloadLength === 127) {
          target[2] = target[3] = 0;
          target.writeUIntBE(dataLength, 4, 6);
        }
        if (!options.mask) {
          return dataLength ? [target, data] : [target];
        }
        target[1] |= 128;
        target[offset - 4] = mask[0];
        target[offset - 3] = mask[1];
        target[offset - 2] = mask[2];
        target[offset - 1] = mask[3];
        if (!dataLength) return [target];
        if (skipMasking) return [target, data];
        if (merge) {
          applyMask(data, mask, target, offset, dataLength);
          return [target];
        }
        applyMask(data, mask, data, 0, dataLength);
        return [target, data];
      }
      /**
       * Sends a close message to the other peer.
       *
       * @param {Number} [code] The status code component of the body
       * @param {(String|Buffer)} [data] The message component of the body
       * @param {Boolean} [mask=false] Specifies whether or not to mask the message
       * @param {Function} [cb] Callback
       * @public
       */
      close(code, data, mask, cb) {
        let buf;
        if (code === void 0) {
          buf = EMPTY_BUFFER;
        } else if (typeof code !== "number" || !isValidStatusCode(code)) {
          throw new TypeError("First argument must be a valid error code number");
        } else if (data === void 0 || !data.length) {
          buf = Buffer.allocUnsafe(2);
          buf.writeUInt16BE(code, 0);
        } else {
          const length = Buffer.byteLength(data);
          if (length > 123) {
            throw new RangeError("The message must not be greater than 123 bytes");
          }
          buf = Buffer.allocUnsafe(2 + length);
          buf.writeUInt16BE(code, 0);
          if (typeof data === "string") {
            buf.write(data, 2);
          } else if (isUint8Array(data)) {
            buf.set(data, 2);
          } else {
            throw new TypeError("Second argument must be a string or a Uint8Array");
          }
        }
        const options = {
          [kByteLength]: buf.length,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: false,
          rsv1: false
        };
        if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, buf, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(buf, options), cb);
        }
      }
      /**
       * Sends a ping message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      ping(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a pong message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      pong(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a data message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Object} options Options object
       * @param {Boolean} [options.binary=false] Specifies whether `data` is binary
       *     or text
       * @param {Boolean} [options.compress=false] Specifies whether or not to
       *     compress `data`
       * @param {Boolean} [options.fin=false] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Function} [cb] Callback
       * @public
       */
      send(data, options, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
        let opcode = options.binary ? 2 : 1;
        let rsv1 = options.compress;
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (this._firstFragment) {
          this._firstFragment = false;
          if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) {
            rsv1 = byteLength >= perMessageDeflate._threshold;
          }
          this._compress = rsv1;
        } else {
          rsv1 = false;
          opcode = 0;
        }
        if (options.fin) this._firstFragment = true;
        const opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, this._compress, opts, cb]);
          } else {
            this.getBlobData(data, this._compress, opts, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, this._compress, opts, cb]);
        } else {
          this.dispatch(data, this._compress, opts, cb);
        }
      }
      /**
       * Gets the contents of a blob as binary data.
       *
       * @param {Blob} blob The blob
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     the data
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      getBlobData(blob, compress, options, cb) {
        this._bufferedBytes += options[kByteLength];
        this._state = GET_BLOB_DATA;
        blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          const data = toBuffer(arrayBuffer);
          if (!compress) {
            this._state = DEFAULT;
            this.sendFrame(_Sender.frame(data, options), cb);
            this.dequeue();
          } else {
            this.dispatch(data, compress, options, cb);
          }
        }).catch((err) => {
          process.nextTick(onError, this, err, cb);
        });
      }
      /**
       * Dispatches a message.
       *
       * @param {(Buffer|String)} data The message to send
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     `data`
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      dispatch(data, compress, options, cb) {
        if (!compress) {
          this.sendFrame(_Sender.frame(data, options), cb);
          return;
        }
        const perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
        this._bufferedBytes += options[kByteLength];
        this._state = DEFLATING;
        perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          this._state = DEFAULT;
          options.readOnly = false;
          this.sendFrame(_Sender.frame(buf, options), cb);
          this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        while (this._state === DEFAULT && this._queue.length) {
          const params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength];
          Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength];
        this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {(Buffer | String)[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list, cb) {
        if (list.length === 2) {
          this._socket.cork();
          this._socket.write(list[0]);
          this._socket.write(list[1], cb);
          this._socket.uncork();
        } else {
          this._socket.write(list[0], cb);
        }
      }
    };
    module2.exports = Sender;
    function callCallbacks(sender, err, cb) {
      if (typeof cb === "function") cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        const params = sender._queue[i];
        const callback = params[params.length - 1];
        if (typeof callback === "function") callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb);
      sender.onerror(err);
    }
  }
});

// node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "node_modules/ws/lib/event-target.js"(exports2, module2) {
    "use strict";
    var { kForOnEventAttribute, kListener } = require_constants();
    var kCode = Symbol("kCode");
    var kData = Symbol("kData");
    var kError = Symbol("kError");
    var kMessage = Symbol("kMessage");
    var kReason = Symbol("kReason");
    var kTarget = Symbol("kTarget");
    var kType = Symbol("kType");
    var kWasClean = Symbol("kWasClean");
    var Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null;
        this[kType] = type;
      }
      /**
       * @type {*}
       */
      get target() {
        return this[kTarget];
      }
      /**
       * @type {String}
       */
      get type() {
        return this[kType];
      }
    };
    Object.defineProperty(Event.prototype, "target", { enumerable: true });
    Object.defineProperty(Event.prototype, "type", { enumerable: true });
    var CloseEvent = class extends Event {
      /**
       * Create a new `CloseEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {Number} [options.code=0] The status code explaining why the
       *     connection was closed
       * @param {String} [options.reason=''] A human-readable string explaining why
       *     the connection was closed
       * @param {Boolean} [options.wasClean=false] Indicates whether or not the
       *     connection was cleanly closed
       */
      constructor(type, options = {}) {
        super(type);
        this[kCode] = options.code === void 0 ? 0 : options.code;
        this[kReason] = options.reason === void 0 ? "" : options.reason;
        this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
      }
      /**
       * @type {Number}
       */
      get code() {
        return this[kCode];
      }
      /**
       * @type {String}
       */
      get reason() {
        return this[kReason];
      }
      /**
       * @type {Boolean}
       */
      get wasClean() {
        return this[kWasClean];
      }
    };
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
    var ErrorEvent = class extends Event {
      /**
       * Create a new `ErrorEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.error=null] The error that generated this event
       * @param {String} [options.message=''] The error message
       */
      constructor(type, options = {}) {
        super(type);
        this[kError] = options.error === void 0 ? null : options.error;
        this[kMessage] = options.message === void 0 ? "" : options.message;
      }
      /**
       * @type {*}
       */
      get error() {
        return this[kError];
      }
      /**
       * @type {String}
       */
      get message() {
        return this[kMessage];
      }
    };
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
    var MessageEvent = class extends Event {
      /**
       * Create a new `MessageEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.data=null] The message content
       */
      constructor(type, options = {}) {
        super(type);
        this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
    var EventTarget = {
      /**
       * Register an event listener.
       *
       * @param {String} type A string representing the event type to listen for
       * @param {(Function|Object)} handler The listener to add
       * @param {Object} [options] An options object specifies characteristics about
       *     the event listener
       * @param {Boolean} [options.once=false] A `Boolean` indicating that the
       *     listener should be invoked at most once after being added. If `true`,
       *     the listener would be automatically removed when invoked.
       * @public
       */
      addEventListener(type, handler, options = {}) {
        for (const listener of this.listeners(type)) {
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            return;
          }
        }
        let wrapper;
        if (type === "message") {
          wrapper = function onMessage(data, isBinary) {
            const event = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "close") {
          wrapper = function onClose(code, message) {
            const event = new CloseEvent("close", {
              code,
              reason: message.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "error") {
          wrapper = function onError(error) {
            const event = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "open") {
          wrapper = function onOpen() {
            const event = new Event("open");
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else {
          return;
        }
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
        wrapper[kListener] = handler;
        if (options.once) {
          this.once(type, wrapper);
        } else {
          this.on(type, wrapper);
        }
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (const listener of this.listeners(type)) {
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
          }
        }
      }
    };
    module2.exports = {
      CloseEvent,
      ErrorEvent,
      Event,
      EventTarget,
      MessageEvent
    };
    function callListener(listener, thisArg, event) {
      if (typeof listener === "object" && listener.handleEvent) {
        listener.handleEvent.call(listener, event);
      } else {
        listener.call(thisArg, event);
      }
    }
  }
});

// node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "node_modules/ws/lib/extension.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function push(dest, name, elem) {
      if (dest[name] === void 0) dest[name] = [elem];
      else dest[name].push(elem);
    }
    function parse(header) {
      const offers = /* @__PURE__ */ Object.create(null);
      let params = /* @__PURE__ */ Object.create(null);
      let mustUnescape = false;
      let isEscaping = false;
      let inQuotes = false;
      let extensionName;
      let paramName;
      let start = -1;
      let code = -1;
      let end = -1;
      let i = 0;
      for (; i < header.length; i++) {
        code = header.charCodeAt(i);
        if (extensionName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (i !== 0 && (code === 32 || code === 9)) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            const name = header.slice(start, end);
            if (code === 44) {
              push(offers, name, params);
              params = /* @__PURE__ */ Object.create(null);
            } else {
              extensionName = name;
            }
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else if (paramName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (code === 32 || code === 9) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            push(params, header.slice(start, end), true);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            start = end = -1;
          } else if (code === 61 && start !== -1 && end === -1) {
            paramName = header.slice(start, i);
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else {
          if (isEscaping) {
            if (tokenChars[code] !== 1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (start === -1) start = i;
            else if (!mustUnescape) mustUnescape = true;
            isEscaping = false;
          } else if (inQuotes) {
            if (tokenChars[code] === 1) {
              if (start === -1) start = i;
            } else if (code === 34 && start !== -1) {
              inQuotes = false;
              end = i;
            } else if (code === 92) {
              isEscaping = true;
            } else {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
          } else if (code === 34 && header.charCodeAt(i - 1) === 61) {
            inQuotes = true;
          } else if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (start !== -1 && (code === 32 || code === 9)) {
            if (end === -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            let value = header.slice(start, end);
            if (mustUnescape) {
              value = value.replace(/\\/g, "");
              mustUnescape = false;
            }
            push(params, paramName, value);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            paramName = void 0;
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        }
      }
      if (start === -1 || inQuotes || code === 32 || code === 9) {
        throw new SyntaxError("Unexpected end of input");
      }
      if (end === -1) end = i;
      const token = header.slice(start, end);
      if (extensionName === void 0) {
        push(offers, token, params);
      } else {
        if (paramName === void 0) {
          push(params, token, true);
        } else if (mustUnescape) {
          push(params, paramName, token.replace(/\\/g, ""));
        } else {
          push(params, paramName, token);
        }
        push(offers, extensionName, params);
      }
      return offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension) => {
        let configurations = extensions[extension];
        if (!Array.isArray(configurations)) configurations = [configurations];
        return configurations.map((params) => {
          return [extension].concat(
            Object.keys(params).map((k) => {
              let values = params[k];
              if (!Array.isArray(values)) values = [values];
              return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
            })
          ).join("; ");
        }).join(", ");
      }).join(", ");
    }
    module2.exports = { format, parse };
  }
});

// node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "node_modules/ws/lib/websocket.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events");
    var https = require("https");
    var http2 = require("http");
    var net = require("net");
    var querystring = require("querystring");
    var tls = require("tls");
    var { randomBytes, createHash } = require("crypto");
    var { Duplex, Readable } = require("stream");
    var { URL: URL2 } = require("url");
    var PerMessageDeflate = require_permessage_deflate();
    var Receiver = require_receiver();
    var Sender = require_sender();
    var { isBlob } = require_validation();
    var {
      BINARY_TYPES,
      CLOSE_TIMEOUT,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants();
    var {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target();
    var { format, parse } = require_extension();
    var { toBuffer } = require_buffer_util();
    var kAborted = Symbol("kAborted");
    var protocolVersions = [8, 13];
    var readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
    var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
    var WebSocket2 = class _WebSocket extends EventEmitter {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address, protocols, options) {
        super();
        this._binaryType = BINARY_TYPES[0];
        this._closeCode = 1006;
        this._closeFrameReceived = false;
        this._closeFrameSent = false;
        this._closeMessage = EMPTY_BUFFER;
        this._closeTimer = null;
        this._errorEmitted = false;
        this._extensions = {};
        this._paused = false;
        this._protocol = "";
        this._readyState = _WebSocket.CONNECTING;
        this._receiver = null;
        this._sender = null;
        this._socket = null;
        if (address !== null) {
          this._bufferedAmount = 0;
          this._isServer = false;
          this._redirects = 0;
          if (protocols === void 0) {
            if (!options || options.protocols === void 0) {
              protocols = [];
            } else if (Array.isArray(options.protocols)) {
              protocols = options.protocols;
            } else {
              protocols = [options.protocols];
            }
          } else if (!Array.isArray(protocols)) {
            if (typeof protocols === "object" && protocols !== null) {
              options = protocols;
              if (options.protocols === void 0) {
                protocols = [];
              } else if (Array.isArray(options.protocols)) {
                protocols = options.protocols;
              } else {
                protocols = [options.protocols];
              }
            } else {
              protocols = [protocols];
            }
          }
          options = initAsClient(this, address, protocols, options);
        } else {
          this._isServer = true;
        }
        if (options.autoPong) {
          this._autoPong = true;
          this._autoPongComplete = () => autoPongComplete(this);
          this._pendingAutoPongs = 0;
          this._maxPendingAutoPongs = options.maxPendingAutoPongs | 0;
        }
        this._closeTimeout = options.closeTimeout;
      }
      /**
       * For historical reasons, the custom "nodebuffer" type is used by the default
       * instead of "blob".
       *
       * @type {String}
       */
      get binaryType() {
        return this._binaryType;
      }
      set binaryType(type) {
        if (!BINARY_TYPES.includes(type)) return;
        this._binaryType = type;
        if (this._receiver) this._receiver._binaryType = type;
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        if (!this._socket) return this._bufferedAmount;
        return this._socket._writableState.length + this._sender._bufferedBytes;
      }
      /**
       * @type {String}
       */
      get extensions() {
        return Object.keys(this._extensions).join();
      }
      /**
       * @type {Boolean}
       */
      get isPaused() {
        return this._paused;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onclose() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onerror() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onopen() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onmessage() {
        return null;
      }
      /**
       * @type {String}
       */
      get protocol() {
        return this._protocol;
      }
      /**
       * @type {Number}
       */
      get readyState() {
        return this._readyState;
      }
      /**
       * @type {String}
       */
      get url() {
        return this._url;
      }
      /**
       * Set up the socket and the internal resources.
       *
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Object} options Options object
       * @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message size
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @private
       */
      setSocket(socket, head, options) {
        const receiver = new Receiver({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxBufferedChunks: options.maxBufferedChunks,
          maxFragments: options.maxFragments,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        });
        const sender = new Sender(socket, this._extensions, options.generateMask);
        this._receiver = receiver;
        this._sender = sender;
        this._socket = socket;
        receiver[kWebSocket] = this;
        sender[kWebSocket] = this;
        socket[kWebSocket] = this;
        receiver.on("conclude", receiverOnConclude);
        receiver.on("drain", receiverOnDrain);
        receiver.on("error", receiverOnError);
        receiver.on("message", receiverOnMessage);
        receiver.on("ping", receiverOnPing);
        receiver.on("pong", receiverOnPong);
        sender.onerror = senderOnError;
        if (socket.setTimeout) socket.setTimeout(0);
        if (socket.setNoDelay) socket.setNoDelay();
        if (head.length > 0) socket.unshift(head);
        socket.on("close", socketOnClose);
        socket.on("data", socketOnData);
        socket.on("end", socketOnEnd);
        socket.on("error", socketOnError);
        this._readyState = _WebSocket.OPEN;
        this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED;
          this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        if (this._extensions[PerMessageDeflate.extensionName]) {
          this._extensions[PerMessageDeflate.extensionName].cleanup();
        }
        this._receiver.removeAllListeners();
        this._readyState = _WebSocket.CLOSED;
        this.emit("close", this._closeCode, this._closeMessage);
      }
      /**
       * Start a closing handshake.
       *
       *          +----------+   +-----------+   +----------+
       *     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
       *    |     +----------+   +-----------+   +----------+     |
       *          +----------+   +-----------+         |
       * CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
       *          +----------+   +-----------+   |
       *    |           |                        |   +---+        |
       *                +------------------------+-->|fin| - - - -
       *    |         +---+                      |   +---+
       *     - - - - -|fin|<---------------------+
       *              +---+
       *
       * @param {Number} [code] Status code explaining why the connection is closing
       * @param {(String|Buffer)} [data] The reason why the connection is
       *     closing
       * @public
       */
      close(code, data) {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this.readyState === _WebSocket.CLOSING) {
          if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) {
            this._socket.end();
          }
          return;
        }
        this._sender.close(code, data, !this._isServer, (err) => {
          if (err) return;
          this._closeFrameSent = true;
          if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) {
            this._socket.end();
          }
        });
        this._readyState = _WebSocket.CLOSING;
        setCloseTimer(this);
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = true;
        this._socket.pause();
      }
      /**
       * Send a ping.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the ping is sent
       * @public
       */
      ping(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.ping(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Send a pong.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the pong is sent
       * @public
       */
      pong(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = false;
        if (!this._receiver._writableState.needDrain) this._socket.resume();
      }
      /**
       * Send a data message.
       *
       * @param {*} data The message to send
       * @param {Object} [options] Options object
       * @param {Boolean} [options.binary] Specifies whether `data` is binary or
       *     text
       * @param {Boolean} [options.compress] Specifies whether or not to compress
       *     `data`
       * @param {Boolean} [options.fin=true] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when data is written out
       * @public
       */
      send(data, options, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof options === "function") {
          cb = options;
          options = {};
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        const opts = {
          binary: typeof data !== "string",
          mask: !this._isServer,
          compress: true,
          fin: true,
          ...options
        };
        if (!this._extensions[PerMessageDeflate.extensionName]) {
          opts.compress = false;
        }
        this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this._socket) {
          this._readyState = _WebSocket.CLOSING;
          this._socket.destroy();
        }
      }
    };
    Object.defineProperty(WebSocket2, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2.prototype, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2.prototype, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    [
      "binaryType",
      "bufferedAmount",
      "extensions",
      "isPaused",
      "protocol",
      "readyState",
      "url"
    ].forEach((property) => {
      Object.defineProperty(WebSocket2.prototype, property, { enumerable: true });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket2.prototype, `on${method}`, {
        enumerable: true,
        get() {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) return listener[kListener];
          }
          return null;
        },
        set(handler) {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          }
          if (typeof handler !== "function") return;
          this.addEventListener(method, handler, {
            [kForOnEventAttribute]: true
          });
        }
      });
    });
    WebSocket2.prototype.addEventListener = addEventListener;
    WebSocket2.prototype.removeEventListener = removeEventListener;
    module2.exports = WebSocket2;
    function initAsClient(websocket, address, protocols, options) {
      const opts = {
        allowSynchronousEvents: true,
        autoPong: true,
        closeTimeout: CLOSE_TIMEOUT,
        protocolVersion: protocolVersions[1],
        maxBufferedChunks: 256 * 1024,
        maxFragments: 16 * 1024,
        maxPayload: 100 * 1024 * 1024,
        maxPendingAutoPongs: 60,
        skipUTF8Validation: false,
        perMessageDeflate: true,
        followRedirects: false,
        maxRedirects: 10,
        ...options,
        socketPath: void 0,
        hostname: void 0,
        protocol: void 0,
        protocols: void 0,
        timeout: void 0,
        method: "GET",
        host: void 0,
        path: void 0,
        port: void 0
      };
      if (!protocolVersions.includes(opts.protocolVersion)) {
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      }
      let parsedUrl;
      if (address instanceof URL2) {
        parsedUrl = address;
      } else {
        try {
          parsedUrl = new URL2(address);
        } catch {
          throw new SyntaxError(`Invalid URL: ${address}`);
        }
      }
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        parsedUrl = new URL2(parsedUrl);
        parsedUrl.protocol = parsedUrl.protocol === "http:" ? "ws:" : "wss:";
      }
      websocket._url = parsedUrl.href;
      const isSecure = parsedUrl.protocol === "wss:";
      const isIpcUrl = parsedUrl.protocol === "ws+unix:";
      let invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) {
        invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`;
      } else if (isIpcUrl && !parsedUrl.pathname) {
        invalidUrlMessage = "The URL's pathname is empty";
      } else if (parsedUrl.hash) {
        invalidUrlMessage = "The URL contains a fragment identifier";
      }
      if (invalidUrlMessage) {
        const err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0) {
          throw err;
        } else {
          emitErrorAndClose(websocket, err);
          return;
        }
      }
      const defaultPort = isSecure ? 443 : 80;
      const key = randomBytes(16).toString("base64");
      const request = isSecure ? https.request : http2.request;
      const protocolSet = /* @__PURE__ */ new Set();
      let perMessageDeflate;
      opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
      opts.defaultPort = opts.defaultPort || defaultPort;
      opts.port = parsedUrl.port || defaultPort;
      opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
      opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key,
        Connection: "Upgrade",
        Upgrade: "websocket"
      };
      opts.path = parsedUrl.pathname + parsedUrl.search;
      opts.timeout = opts.handshakeTimeout;
      if (opts.perMessageDeflate) {
        perMessageDeflate = new PerMessageDeflate({
          ...opts.perMessageDeflate,
          isServer: false,
          maxPayload: opts.maxPayload
        });
        opts.headers["Sec-WebSocket-Extensions"] = format({
          [PerMessageDeflate.extensionName]: perMessageDeflate.offer()
        });
      }
      if (protocols.length) {
        for (const protocol of protocols) {
          if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) {
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          }
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin) {
        if (opts.protocolVersion < 13) {
          opts.headers["Sec-WebSocket-Origin"] = opts.origin;
        } else {
          opts.headers.Origin = opts.origin;
        }
      }
      if (parsedUrl.username || parsedUrl.password) {
        const username = querystring.unescape(parsedUrl.username);
        const password = querystring.unescape(parsedUrl.password);
        opts.auth = `${username}:${password}`;
      }
      if (isIpcUrl) {
        const i = opts.path.indexOf(":");
        if (i === -1) {
          opts.socketPath = opts.path;
          opts.path = "";
        } else {
          opts.socketPath = opts.path.slice(0, i);
          opts.path = opts.path.slice(i + 1);
        }
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl;
          websocket._originalSecure = isSecure;
          websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          const headers = options && options.headers;
          options = { ...options, headers: {} };
          if (headers) {
            for (const [key2, value] of Object.entries(headers)) {
              options.headers[key2.toLowerCase()] = value;
            }
          }
        } else if (websocket.listenerCount("redirect") === 0) {
          const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
          if (!isSameHost || websocket._originalSecure && !isSecure) {
            delete opts.headers.authorization;
            delete opts.headers.cookie;
            if (!isSameHost) delete opts.headers.host;
            opts.auth = void 0;
          }
        }
        if (opts.auth && !options.headers.authorization) {
          options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
        }
        try {
          req = websocket._req = request(opts);
        } catch (err) {
          if (websocket._redirects === 0) throw err;
          emitErrorAndClose(websocket, err);
          return;
        }
        if (websocket._redirects) {
          websocket.emit("redirect", websocket.url, req);
        }
      } else {
        req = websocket._req = request(opts);
      }
      if (opts.timeout) {
        req.on("timeout", () => {
          abortHandshake(websocket, req, "Opening handshake has timed out");
        });
      }
      req.on("error", (err) => {
        if (req === null || req[kAborted]) return;
        req = websocket._req = null;
        emitErrorAndClose(websocket, err);
      });
      req.on("response", (res) => {
        const location = res.headers.location;
        const statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL2(location, address);
          } catch (e) {
            const err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else if (!websocket.emit("unexpected-response", req, res)) {
          abortHandshake(
            websocket,
            req,
            `Unexpected server response: ${res.statusCode}`
          );
        }
      });
      req.on("upgrade", (res, socket, head) => {
        websocket.emit("upgrade", res);
        if (websocket.readyState !== WebSocket2.CONNECTING) return;
        req = websocket._req = null;
        const upgrade = res.headers.upgrade;
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        const serverProt = res.headers["sec-websocket-protocol"];
        let protError;
        if (serverProt !== void 0) {
          if (!protocolSet.size) {
            protError = "Server sent a subprotocol but none was requested";
          } else if (!protocolSet.has(serverProt)) {
            protError = "Server sent an invalid subprotocol";
          }
        } else if (protocolSet.size) {
          protError = "Server sent no subprotocol";
        }
        if (protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        if (serverProt) websocket._protocol = serverProt;
        const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            const message = "Server sent a Sec-WebSocket-Extensions header but no extension was requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          let extensions;
          try {
            extensions = parse(secWebSocketExtensions);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          const extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate.extensionName) {
            const message = "Server indicated an extension that was not requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate.extensionName]);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          websocket._extensions[PerMessageDeflate.extensionName] = perMessageDeflate;
        }
        websocket.setSocket(socket, head, {
          allowSynchronousEvents: opts.allowSynchronousEvents,
          generateMask: opts.generateMask,
          maxBufferedChunks: opts.maxBufferedChunks,
          maxFragments: opts.maxFragments,
          maxPayload: opts.maxPayload,
          skipUTF8Validation: opts.skipUTF8Validation
        });
      });
      if (opts.finishRequest) {
        opts.finishRequest(req, websocket);
      } else {
        req.end();
      }
      return opts;
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket2.CLOSING;
      websocket._errorEmitted = true;
      websocket.emit("error", err);
      websocket.emitClose();
    }
    function netConnect(options) {
      options.path = options.socketPath;
      return net.connect(options);
    }
    function tlsConnect(options) {
      options.path = void 0;
      if (!options.servername && options.servername !== "") {
        options.servername = net.isIP(options.host) ? "" : options.host;
      }
      return tls.connect(options);
    }
    function abortHandshake(websocket, stream, message) {
      websocket._readyState = WebSocket2.CLOSING;
      const err = new Error(message);
      Error.captureStackTrace(err, abortHandshake);
      if (stream.setHeader) {
        stream[kAborted] = true;
        stream.abort();
        if (stream.socket && !stream.socket.destroyed) {
          stream.socket.destroy();
        }
        process.nextTick(emitErrorAndClose, websocket, err);
      } else {
        stream.destroy(err);
        stream.once("error", websocket.emit.bind(websocket, "error"));
        stream.once("close", websocket.emitClose.bind(websocket));
      }
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        const length = isBlob(data) ? data.size : toBuffer(data).length;
        if (websocket._socket) websocket._sender._bufferedBytes += length;
        else websocket._bufferedAmount += length;
      }
      if (cb) {
        const err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code, reason) {
      const websocket = this[kWebSocket];
      websocket._closeFrameReceived = true;
      websocket._closeCode = code;
      if (reason.length === 0) {
        websocket._closeMessage = EMPTY_BUFFER;
      } else {
        websocket._closeMessage = Buffer.allocUnsafeSlow(reason.length);
        websocket._closeMessage.set(reason);
      }
      if (websocket._socket[kWebSocket] === void 0) return;
      websocket._socket.removeListener("data", socketOnData);
      process.nextTick(resume, websocket._socket);
      if (code === 1005) websocket.close();
      else websocket.close(code, reason);
    }
    function receiverOnDrain() {
      const websocket = this[kWebSocket];
      if (!websocket.isPaused) websocket._socket.resume();
    }
    function receiverOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket._socket[kWebSocket] !== void 0) {
        websocket._socket.removeListener("data", socketOnData);
        process.nextTick(resume, websocket._socket);
        websocket.close(err[kStatusCode]);
      }
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      const websocket = this[kWebSocket];
      if (websocket._autoPong && websocket.readyState === WebSocket2.OPEN) {
        if (websocket._maxPendingAutoPongs > 0 && websocket._pendingAutoPongs >= websocket._maxPendingAutoPongs) {
          websocket.terminate();
        } else {
          websocket._pendingAutoPongs++;
          websocket.pong(data, !this._isServer, websocket._autoPongComplete);
        }
      }
      websocket.emit("ping", data);
    }
    function autoPongComplete(websocket) {
      websocket._pendingAutoPongs--;
    }
    function receiverOnPong(data) {
      this[kWebSocket].emit("pong", data);
    }
    function resume(stream) {
      stream.resume();
    }
    function senderOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket.readyState === WebSocket2.CLOSED) return;
      if (websocket.readyState === WebSocket2.OPEN) {
        websocket._readyState = WebSocket2.CLOSING;
        setCloseTimer(websocket);
      }
      this._socket.end();
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        websocket._closeTimeout
      );
    }
    function socketOnClose() {
      const websocket = this[kWebSocket];
      this.removeListener("close", socketOnClose);
      this.removeListener("data", socketOnData);
      this.removeListener("end", socketOnEnd);
      websocket._readyState = WebSocket2.CLOSING;
      if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
        const chunk = this.read(this._readableState.length);
        websocket._receiver.write(chunk);
      }
      websocket._receiver.end();
      this[kWebSocket] = void 0;
      clearTimeout(websocket._closeTimer);
      if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) {
        websocket.emitClose();
      } else {
        websocket._receiver.on("error", receiverOnFinish);
        websocket._receiver.on("finish", receiverOnFinish);
      }
    }
    function socketOnData(chunk) {
      if (!this[kWebSocket]._receiver.write(chunk)) {
        this.pause();
      }
    }
    function socketOnEnd() {
      const websocket = this[kWebSocket];
      websocket._readyState = WebSocket2.CLOSING;
      websocket._receiver.end();
      this.end();
    }
    function socketOnError() {
      const websocket = this[kWebSocket];
      this.removeListener("error", socketOnError);
      this.on("error", NOOP);
      if (websocket) {
        websocket._readyState = WebSocket2.CLOSING;
        this.destroy();
      }
    }
  }
});

// node_modules/ws/lib/stream.js
var require_stream = __commonJS({
  "node_modules/ws/lib/stream.js"(exports2, module2) {
    "use strict";
    var WebSocket2 = require_websocket();
    var { Duplex } = require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      if (!this.destroyed && this._writableState.finished) {
        this.destroy();
      }
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError);
      this.destroy();
      if (this.listenerCount("error") === 0) {
        this.emit("error", err);
      }
    }
    function createWebSocketStream(ws2, options) {
      let terminateOnDestroy = true;
      const duplex = new Duplex({
        ...options,
        autoDestroy: false,
        emitClose: false,
        objectMode: false,
        writableObjectMode: false
      });
      ws2.on("message", function message(msg, isBinary) {
        const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        if (!duplex.push(data)) ws2.pause();
      });
      ws2.once("error", function error(err) {
        if (duplex.destroyed) return;
        terminateOnDestroy = false;
        duplex.destroy(err);
      });
      ws2.once("close", function close() {
        if (duplex.destroyed) return;
        duplex.push(null);
      });
      duplex._destroy = function(err, callback) {
        if (ws2.readyState === ws2.CLOSED) {
          callback(err);
          process.nextTick(emitClose, duplex);
          return;
        }
        let called = false;
        ws2.once("error", function error(err2) {
          called = true;
          callback(err2);
        });
        ws2.once("close", function close() {
          if (!called) callback(err);
          process.nextTick(emitClose, duplex);
        });
        if (terminateOnDestroy) ws2.terminate();
      };
      duplex._final = function(callback) {
        if (ws2.readyState === ws2.CONNECTING) {
          ws2.once("open", function open() {
            duplex._final(callback);
          });
          return;
        }
        if (ws2._socket === null) return;
        if (ws2._socket._writableState.finished) {
          callback();
          if (duplex._readableState.endEmitted) duplex.destroy();
        } else {
          ws2._socket.once("finish", function finish() {
            callback();
          });
          ws2.close();
        }
      };
      duplex._read = function() {
        if (ws2.isPaused) ws2.resume();
      };
      duplex._write = function(chunk, encoding, callback) {
        if (ws2.readyState === ws2.CONNECTING) {
          ws2.once("open", function open() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws2.send(chunk, callback);
      };
      duplex.on("end", duplexOnEnd);
      duplex.on("error", duplexOnError);
      return duplex;
    }
    module2.exports = createWebSocketStream;
  }
});

// node_modules/ws/lib/subprotocol.js
var require_subprotocol = __commonJS({
  "node_modules/ws/lib/subprotocol.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function parse(header) {
      const protocols = /* @__PURE__ */ new Set();
      let start = -1;
      let end = -1;
      let i = 0;
      for (i; i < header.length; i++) {
        const code = header.charCodeAt(i);
        if (end === -1 && tokenChars[code] === 1) {
          if (start === -1) start = i;
        } else if (i !== 0 && (code === 32 || code === 9)) {
          if (end === -1 && start !== -1) end = i;
        } else if (code === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          const protocol2 = header.slice(start, end);
          if (protocols.has(protocol2)) {
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          }
          protocols.add(protocol2);
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      }
      if (start === -1 || end !== -1) {
        throw new SyntaxError("Unexpected end of input");
      }
      const protocol = header.slice(start, i);
      if (protocols.has(protocol)) {
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      }
      protocols.add(protocol);
      return protocols;
    }
    module2.exports = { parse };
  }
});

// node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "node_modules/ws/lib/websocket-server.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events");
    var http2 = require("http");
    var { Duplex } = require("stream");
    var { createHash } = require("crypto");
    var extension = require_extension();
    var PerMessageDeflate = require_permessage_deflate();
    var subprotocol = require_subprotocol();
    var WebSocket2 = require_websocket();
    var { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants();
    var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
    var RUNNING = 0;
    var CLOSING = 1;
    var CLOSED = 2;
    var WebSocketServer2 = class extends EventEmitter {
      /**
       * Create a `WebSocketServer` instance.
       *
       * @param {Object} options Configuration options
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Boolean} [options.autoPong=true] Specifies whether or not to
       *     automatically send a pong in response to a ping
       * @param {Number} [options.backlog=511] The maximum length of the queue of
       *     pending connections
       * @param {Boolean} [options.clientTracking=true] Specifies whether or not to
       *     track clients
       * @param {Number} [options.closeTimeout=30000] Duration in milliseconds to
       *     wait for the closing handshake to finish after `websocket.close()` is
       *     called
       * @param {Function} [options.handleProtocols] A hook to handle protocols
       * @param {String} [options.host] The hostname where to bind the server
       * @param {Number} [options.maxBufferedChunks=262144] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=16384] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=104857600] The maximum allowed message
       *     size
       * @param {Number} [options.maxPendingAutoPongs=60] The maximum number of
       *     pending automatic pongs
       * @param {Boolean} [options.noServer=false] Enable no server mode
       * @param {String} [options.path] Accept only connections matching this path
       * @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
       *     permessage-deflate
       * @param {Number} [options.port] The port where to bind the server
       * @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
       *     server to use
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @param {Function} [options.verifyClient] A hook to reject connections
       * @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
       *     class to use. It must be the `WebSocket` class or class that extends it
       * @param {Function} [callback] A listener for the `listening` event
       */
      constructor(options, callback) {
        super();
        options = {
          allowSynchronousEvents: true,
          autoPong: true,
          maxBufferedChunks: 256 * 1024,
          maxFragments: 16 * 1024,
          maxPayload: 100 * 1024 * 1024,
          maxPendingAutoPongs: 60,
          skipUTF8Validation: false,
          perMessageDeflate: false,
          handleProtocols: null,
          clientTracking: true,
          closeTimeout: CLOSE_TIMEOUT,
          verifyClient: null,
          noServer: false,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket: WebSocket2,
          ...options
        };
        if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) {
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        }
        if (options.port != null) {
          this._server = http2.createServer((req, res) => {
            const body = http2.STATUS_CODES[426];
            res.writeHead(426, {
              "Content-Length": body.length,
              "Content-Type": "text/plain"
            });
            res.end(body);
          });
          this._server.listen(
            options.port,
            options.host,
            options.backlog,
            callback
          );
        } else if (options.server) {
          this._server = options.server;
        }
        if (this._server) {
          const emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        if (options.perMessageDeflate === true) options.perMessageDeflate = {};
        if (options.clientTracking) {
          this.clients = /* @__PURE__ */ new Set();
          this._shouldEmitClose = false;
        }
        this.options = options;
        this._state = RUNNING;
      }
      /**
       * Returns the bound address, the address family name, and port of the server
       * as reported by the operating system if listening on an IP socket.
       * If the server is listening on a pipe or UNIX domain socket, the name is
       * returned as a string.
       *
       * @return {(Object|String|null)} The address of the server
       * @public
       */
      address() {
        if (this.options.noServer) {
          throw new Error('The server is operating in "noServer" mode');
        }
        if (!this._server) return null;
        return this._server.address();
      }
      /**
       * Stop the server from accepting new connections and emit the `'close'` event
       * when all existing connections are closed.
       *
       * @param {Function} [cb] A one-time listener for the `'close'` event
       * @public
       */
      close(cb) {
        if (this._state === CLOSED) {
          if (cb) {
            this.once("close", () => {
              cb(new Error("The server is not running"));
            });
          }
          process.nextTick(emitClose, this);
          return;
        }
        if (cb) this.once("close", cb);
        if (this._state === CLOSING) return;
        this._state = CLOSING;
        if (this.options.noServer || this.options.server) {
          if (this._server) {
            this._removeListeners();
            this._removeListeners = this._server = null;
          }
          if (this.clients) {
            if (!this.clients.size) {
              process.nextTick(emitClose, this);
            } else {
              this._shouldEmitClose = true;
            }
          } else {
            process.nextTick(emitClose, this);
          }
        } else {
          const server = this._server;
          this._removeListeners();
          this._removeListeners = this._server = null;
          server.close(() => {
            emitClose(this);
          });
        }
      }
      /**
       * See if a given request should be handled by this server instance.
       *
       * @param {http.IncomingMessage} req Request object to inspect
       * @return {Boolean} `true` if the request is valid, else `false`
       * @public
       */
      shouldHandle(req) {
        if (this.options.path) {
          const index = req.url.indexOf("?");
          const pathname = index !== -1 ? req.url.slice(0, index) : req.url;
          if (pathname !== this.options.path) return false;
        }
        return true;
      }
      /**
       * Handle a HTTP Upgrade request.
       *
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @public
       */
      handleUpgrade(req, socket, head, cb) {
        socket.on("error", socketOnError);
        const key = req.headers["sec-websocket-key"];
        const upgrade = req.headers.upgrade;
        const version = req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          const message = "Invalid HTTP method";
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, message);
          return;
        }
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          const message = "Invalid Upgrade header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (key === void 0 || !keyRegex.test(key)) {
          const message = "Missing or invalid Sec-WebSocket-Key header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (version !== "13" && version !== "8") {
          const message = "Missing or invalid Sec-WebSocket-Version header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message, {
            "Sec-WebSocket-Version": "13, 8"
          });
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
        let protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0) {
          try {
            protocols = subprotocol.parse(secWebSocketProtocol);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Protocol header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
        const extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          const perMessageDeflate = new PerMessageDeflate({
            ...this.options.perMessageDeflate,
            isServer: true,
            maxPayload: this.options.maxPayload
          });
          try {
            const offers = extension.parse(secWebSocketExtensions);
            if (offers[PerMessageDeflate.extensionName]) {
              perMessageDeflate.accept(offers[PerMessageDeflate.extensionName]);
              extensions[PerMessageDeflate.extensionName] = perMessageDeflate;
            }
          } catch (err) {
            const message = "Invalid or unacceptable Sec-WebSocket-Extensions header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        if (this.options.verifyClient) {
          const info = {
            origin: req.headers[`${version === "8" ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info, (verified, code, message, headers) => {
              if (!verified) {
                return abortHandshake(socket, code || 401, message, headers);
              }
              this.completeUpgrade(
                extensions,
                key,
                protocols,
                req,
                socket,
                head,
                cb
              );
            });
            return;
          }
          if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
        }
        this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
      }
      /**
       * Upgrade the connection to WebSocket.
       *
       * @param {Object} extensions The accepted extensions
       * @param {String} key The value of the `Sec-WebSocket-Key` header
       * @param {Set} protocols The subprotocols
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @throws {Error} If called more than once with the same socket
       * @private
       */
      completeUpgrade(extensions, key, protocols, req, socket, head, cb) {
        if (!socket.readable || !socket.writable) return socket.destroy();
        if (socket[kWebSocket]) {
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        }
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        const headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${digest}`
        ];
        const ws2 = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          if (protocol) {
            headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
            ws2._protocol = protocol;
          }
        }
        if (extensions[PerMessageDeflate.extensionName]) {
          const params = extensions[PerMessageDeflate.extensionName].params;
          const value = extension.format({
            [PerMessageDeflate.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`);
          ws2._extensions = extensions;
        }
        this.emit("headers", headers, req);
        socket.write(headers.concat("\r\n").join("\r\n"));
        socket.removeListener("error", socketOnError);
        ws2.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxBufferedChunks: this.options.maxBufferedChunks,
          maxFragments: this.options.maxFragments,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        });
        if (this.clients) {
          this.clients.add(ws2);
          ws2.on("close", () => {
            this.clients.delete(ws2);
            if (this._shouldEmitClose && !this.clients.size) {
              process.nextTick(emitClose, this);
            }
          });
        }
        cb(ws2, req);
      }
    };
    module2.exports = WebSocketServer2;
    function addListeners(server, map) {
      for (const event of Object.keys(map)) server.on(event, map[event]);
      return function removeListeners() {
        for (const event of Object.keys(map)) {
          server.removeListener(event, map[event]);
        }
      };
    }
    function emitClose(server) {
      server._state = CLOSED;
      server.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code, message, headers) {
      message = message || http2.STATUS_CODES[code];
      headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message),
        ...headers
      };
      socket.once("finish", socket.destroy);
      socket.end(
        `HTTP/1.1 ${code} ${http2.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message
      );
    }
    function abortHandshakeOrEmitwsClientError(server, req, socket, code, message, headers) {
      if (server.listenerCount("wsClientError")) {
        const err = new Error(message);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
        server.emit("wsClientError", err, socket, req);
      } else {
        abortHandshake(socket, code, message, headers);
      }
    }
  }
});

// node_modules/ws/index.js
var require_ws = __commonJS({
  "node_modules/ws/index.js"(exports2, module2) {
    "use strict";
    var createWebSocketStream = require_stream();
    var extension = require_extension();
    var PerMessageDeflate = require_permessage_deflate();
    var Receiver = require_receiver();
    var Sender = require_sender();
    var subprotocol = require_subprotocol();
    var WebSocket2 = require_websocket();
    var WebSocketServer2 = require_websocket_server();
    WebSocket2.createWebSocketStream = createWebSocketStream;
    WebSocket2.extension = extension;
    WebSocket2.PerMessageDeflate = PerMessageDeflate;
    WebSocket2.Receiver = Receiver;
    WebSocket2.Sender = Sender;
    WebSocket2.Server = WebSocketServer2;
    WebSocket2.subprotocol = subprotocol;
    WebSocket2.WebSocket = WebSocket2;
    WebSocket2.WebSocketServer = WebSocketServer2;
    module2.exports = WebSocket2;
  }
});

// src/traps.js
function sawAt([x0, y0, x1, y1, period, offset = 0, r = 32], tick2) {
  const f = (1 - Math.cos((tick2 + offset) * Math.PI * 2 / period)) / 2;
  return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, r };
}
function jetAt([g, x, period, duration, offset = 0, h = 212], s) {
  const t = (s.tick + offset) % period;
  const active = t < duration, remaining = active ? duration - t : period - t;
  const rising = active ? Math.min(1, (t + 1) / 8, remaining / 8) : 0;
  const f = s.plats[g];
  return {
    x: x + f.dx,
    y: f.y,
    h,
    top: f.y - h * rising,
    active,
    remaining,
    warn: !active && remaining <= 39,
    progress: active ? t / duration : (t - duration) / (period - duration)
  };
}
function pulseAt([g, period, duration, offset = 0], tick2) {
  const t = (tick2 + offset) % period, on = t < duration;
  const left = on ? duration - t : period - t;
  return { on, left, warn: on && left <= 37, progress: on ? left / duration : 1 - left / (period - duration) };
}
function danger(s, l, p) {
  if (p.bot || p.inv || p.hurt) return 0;
  for (const rail of l.saws || []) {
    const { x, y, r } = sawAt(rail, s.tick);
    const dy = Math.max(0, p.y - 61 - y, y - p.y + 12);
    if ((p.x - x) ** 2 + dy ** 2 < (r + 9) ** 2) return p.x >= x ? 1 : -1;
  }
  for (const vent of l.jets || []) {
    const { x, y, top, active } = jetAt(vent, s);
    if (active && Math.abs(p.x - x) < 34 && p.y > top + 5 && p.y - 62 < y) return p.x >= x ? 1 : -1;
  }
  return 0;
}
var init_traps = __esm({
  "src/traps.js"() {
  }
});

// src/levels.js
var levels_exports = {};
__export(levels_exports, {
  B: () => B,
  FPS: () => FPS,
  H: () => H,
  STEP: () => STEP,
  W: () => W,
  chapterFor: () => chapterFor,
  chapters: () => chapters,
  levels: () => levels,
  themeFor: () => themeFor,
  themes: () => themes
});
var W, H, FPS, STEP, B, themes, levels, themeFor, chapters, chapterFor;
var init_levels = __esm({
  "src/levels.js"() {
    W = 1440;
    H = 810;
    FPS = 60;
    STEP = 1 / FPS;
    B = { LEFT: 1, RIGHT: 2, JUMP: 4, HIT: 8, GRAB: 16, STACK: 32, DOWN: 64 };
    themes = ["风之群岛", "落日风车谷", "星月王国", "飞瀑秘境", "极光雪原", "流沙钟城", "烈焰熔炉", "雷霆天宫"];
    levels = [
      {
        name: "云端启程",
        hint: "跳上浮岛，带着金钥匙走到大门前。",
        par: 18,
        ground: [[-104, 373, 592], [456, 666, 476], [737, 945, 344], [868, 1104, 617], [1130, 1540, 475]],
        spawn: 145,
        door: 1298,
        keys: [[2, 839]],
        guards: [[3, 990]],
        stars: [[408, 408], [690, 297], [1040, 426]],
        sign: [0, 307],
        tree: 18,
        ruins: 1438
      },
      {
        name: "借个肩膀",
        hint: "靠近高台边缘按 L 叠起，再向右跳。",
        par: 24,
        ground: [[-110, 382, 604], [464, 748, 390], [820, 1014, 528], [1090, 1550, 317], [504, 681, 660]],
        spawn: 142,
        door: 1288,
        keys: [[1, 612]],
        guards: [],
        stars: [[403, 338], [592, 598], [1056, 274]],
        sign: [0, 309, 1],
        tree: 8,
        ruins: 1430
      },
      {
        name: "夺钥行动",
        hint: "靠近红色守卫，按 J 击晕，再按 K 抢夺。",
        par: 24,
        ground: [[-105, 324, 580], [395, 562, 453], [632, 995, 376], [1067, 1550, 512], [698, 885, 632]],
        spawn: 134,
        door: 1298,
        keys: [[2, 844, 0]],
        guards: [[2, 844], [4, 770]],
        stars: [[359, 387], [811, 566], [1086, 389]],
        sign: [0, 262],
        tree: -2,
        ruins: 1440
      },
      {
        name: "逆风回廊",
        hint: "先登上右侧的高台，再向左折返取钥匙。",
        par: 30,
        ground: [[-100, 320, 618], [400, 611, 536], [734, 924, 428], [388, 616, 262], [1020, 1535, 516], [727, 922, 661]],
        spawn: 131,
        door: 1285,
        keys: [[3, 490]],
        guards: [[5, 807], [4, 1124]],
        stars: [[338, 442], [692, 224], [1016, 437]],
        sign: [0, 260],
        tree: 0,
        ruins: 1438
      },
      {
        name: "风车渡口",
        hint: "蓝色浮岛会移动，等它靠近再起跳。",
        par: 30,
        ground: [[-100, 322, 577], [436, 627, 469, 94, 0, 3.9], [727, 901, 289, 0, 66, 4.2], [718, 951, 610], [1094, 1520, 445]],
        spawn: 125,
        door: 1288,
        keys: [[2, 818]],
        guards: [[3, 817]],
        stars: [[389, 382], [828, 537], [1047, 405]],
        sign: [0, 260],
        tree: 0,
        ruins: 1438
      },
      {
        name: "双人机关",
        hint: "踩下蓝色踏板，搭起光桥。AI 会留下帮你守住它。",
        par: 30,
        ground: [[-100, 292, 617], [376, 654, 482], [758, 962, 422], [1060, 1530, 381], [170, 398, 268]],
        spawn: 109,
        door: 1300,
        keys: [[4, 281]],
        guards: [[3, 1149]],
        plate: [1, 532],
        bridge: 2,
        stars: [[307, 452], [499, 285], [972, 333]],
        sign: [0, 240],
        tree: -38,
        ruins: 1435
      },
      {
        name: "星辉弹跳",
        hint: "金色弹簧能把你送到高处。按住方向键控制落点。",
        par: 28,
        ground: [[-100, 310, 589], [392, 596, 631], [506, 735, 285], [818, 1040, 418], [1116, 1530, 287], [853, 1036, 653]],
        spawn: 120,
        door: 1296,
        keys: [[2, 636]],
        guards: [[3, 920]],
        springs: [[1, 496], [5, 945]],
        stars: [[406, 500], [796, 324], [1029, 572]],
        sign: [0, 247],
        tree: -6,
        ruins: 1432
      },
      {
        name: "夜空接力",
        hint: "两把钥匙都要送到大门。按 K 可以把钥匙抛给队友。",
        par: 40,
        ground: [[-100, 342, 524], [401, 631, 322], [662, 894, 563, 0, 56, 3.6], [948, 1540, 448], [987, 1196, 234]],
        spawn: 138,
        door: 1302,
        keys: [[1, 523], [2, 776, 0]],
        guards: [[2, 776], [3, 1098]],
        stars: [[387, 277], [701, 445], [1094, 182]],
        sign: [0, 280, 1],
        tree: 8,
        ruins: 1437
      },
      {
        name: "天空之门",
        hint: "收集两把钥匙，点亮光桥，一起穿过天空之门！",
        par: 48,
        ground: [[-115, 290, 615], [348, 572, 498], [278, 501, 280], [627, 865, 381], [902, 1100, 588, 0, 54, 3.5], [1169, 1540, 390]],
        spawn: 109,
        door: 1318,
        keys: [[2, 328], [4, 1e3, 0]],
        guards: [[4, 1e3], [2, 458]],
        plate: [1, 464],
        bridge: 3,
        springs: [[4, 1067]],
        stars: [[309, 424], [624, 200], [1129, 319]],
        sign: [0, 232],
        tree: -36,
        ruins: 1458
      },
      {
        name: "乘风飞瀑",
        hint: "走进蓝色气流，升到顶端再向右移动。",
        par: 27,
        ground: [[-110, 316, 574], [392, 622, 635], [662, 880, 295], [921, 1126, 519], [1181, 1540, 367]],
        spawn: 123,
        door: 1315,
        keys: [[2, 775]],
        guards: [[3, 988]],
        vents: [[1, 532, 231]],
        stars: [[376, 397], [532, 347], [1061, 455]],
        sign: [0, 260],
        tree: -12,
        ruins: 1450
      },
      {
        name: "藤蔓双锁",
        hint: "按两次 J 打破藤笼，再去下层抢守卫的钥匙。",
        par: 40,
        ground: [[-106, 334, 583], [398, 685, 430], [729, 1042, 603], [795, 985, 259], [1114, 1540, 383]],
        spawn: 125,
        door: 1290,
        keys: [[1, 569], [2, 847, 0]],
        seals: [0],
        guards: [[2, 847]],
        stars: [[358, 381], [889, 196], [1085, 335]],
        sign: [0, 277],
        tree: 0,
        ruins: 1436
      },
      {
        name: "回环秘径",
        hint: "站进紫色传送环按 ↓ 穿越，再从守卫手里抢到钥匙。",
        par: 39,
        ground: [[-110, 344, 579], [423, 648, 588], [190, 412, 302], [530, 766, 300], [833, 1086, 644], [1154, 1540, 367]],
        spawn: 128,
        door: 1302,
        keys: [[3, 662, 0]],
        guards: [[3, 662], [5, 1195]],
        portals: [[1, 537], [2, 290]],
        vents: [[4, 982, 249]],
        stars: [[375, 404], [552, 162], [983, 468]],
        sign: [0, 281],
        tree: 0,
        ruins: 1436
      },
      {
        name: "薄冰快跑",
        hint: "有裂纹的薄冰会碎裂。保持移动，冰面很快就会恢复。",
        par: 29,
        ground: [[-100, 300, 607], [384, 559, 493], [659, 883, 385], [945, 1125, 562], [1184, 1540, 351]],
        spawn: 118,
        door: 1312,
        keys: [[2, 775]],
        guards: [],
        fragile: [1, 3],
        stars: [[366, 436], [606, 307], [1016, 488]],
        sign: [0, 246],
        tree: -14,
        ruins: 1452
      },
      {
        name: "冰湖双影",
        hint: "下层夺钥匙，按 ↓ 穿过传送环，再向左击碎冰晶。",
        par: 45,
        ground: [[-110, 296, 596], [392, 586, 483, 46, 0, 4.6], [684, 1057, 614], [796, 1073, 323], [403, 611, 283], [1152, 1540, 453]],
        spawn: 117,
        door: 1310,
        keys: [[4, 514], [2, 778, 0]],
        guards: [[2, 778]],
        seals: [0],
        portals: [[2, 979], [3, 1005]],
        stars: [[382, 406], [693, 231], [1134, 348]],
        sign: [0, 235],
        tree: -16,
        ruins: 1449
      },
      {
        name: "极光之巅",
        hint: "集齐三把钥匙。击碎两块冰晶，抢下守卫手中的最后一把。",
        par: 58,
        ground: [[-100, 303, 608], [374, 589, 478], [219, 459, 258], [648, 831, 371], [854, 1120, 594], [1165, 1540, 337], [616, 789, 659]],
        spawn: 124,
        door: 1316,
        keys: [[2, 339], [6, 705], [4, 937, 0]],
        seals: [0, 1],
        guards: [[4, 937]],
        fragile: [3],
        vents: [[4, 1066, 231]],
        stars: [[327, 427], [688, 295], [1066, 398]],
        sign: [0, 249],
        tree: -6,
        ruins: 1452
      },
      // Clockworks. Coordinates span the width of the whole course. All action
      // deadlines are counted from the first input, so waiting on spawn is safe.
      {
        name: "摆锯回廊",
        theme: 5,
        width: 2120,
        par: 48,
        spawn: 122,
        door: 1984,
        hint: "观察红色锯轮的轨迹。等它滑到低处再跳，最后借肩上高台。",
        guide: "先拿高处的钥匙，再下到守卫所在的岛。向右叠跳登上最后的高台，再跳向大门。",
        ground: [[-100, 303, 610], [438, 638, 480], [721, 953, 324], [739, 935, 626], [1040, 1320, 516], [1480, 1686, 300], [1810, 2220, 456]],
        saws: [[371, 273, 371, 598, 188, 26], [1400, 202, 1400, 564, 194, 8]],
        keys: [[2, 847], [4, 1179, 0]],
        guards: [[4, 1179]],
        stars: [[403, 392], [829, 568], [1843, 192]],
        sign: [0, 243, 1]
      },
      {
        name: "逆走钟塔",
        theme: 5,
        width: 2090,
        par: 54,
        spawn: 118,
        door: 1958,
        hint: "金盾守卫要连打两拳，再按 K 抢夺。记得回左上方取钥匙。",
        guide: "在移动岛上叠起，登上左上方。击败金盾守卫后，下穿到弹簧，朝右侧的升降台飞。",
        ground: [[-97, 296, 604], [384, 623, 490, 45, 0, 4.3], [731, 991, 361], [334, 554, 252], [802, 1024, 644], [1113, 1282, 307, 0, 38, 3.9], [1460, 1712, 554], [1822, 2190, 325]],
        keys: [[3, 432], [2, 862, 0]],
        guards: [[2, 862, 1], [6, 1534]],
        springs: [[4, 962]],
        saws: [[1371, 185, 1371, 536, 173, 107]],
        stars: [[369, 402], [865, 581], [1791, 265]],
        sign: [0, 237, 1]
      },
      {
        name: "翡翠电闸",
        theme: 5,
        width: 2290,
        par: 54,
        spawn: 124,
        door: 2151,
        hint: "先叠到左上层，按 J 敲亮绿晶开关，远处的绿锁就会解除。",
        guide: "从第一个平台向左上方叠跳。开锁后跨过锯轮，借升降台登上钥匙岛。下穿到守卫身边。",
        ground: [[-108, 301, 617], [386, 609, 515], [298, 539, 280], [725, 907, 454, 0, 44, 3.6], [1030, 1257, 318], [1005, 1328, 629], [1430, 1602, 508, 43, 0, 3.7], [1740, 1903, 368], [2041, 2390, 508]],
        latch: [2, 406, 0],
        keys: [[4, 1140], [5, 1207, 0]],
        guards: [[5, 1207]],
        saws: [[662, 201, 662, 576, 216, 59], [1973, 249, 1973, 553, 161, 45]],
        stars: [[336, 214], [851, 380], [1668, 286]],
        sign: [0, 242, 1]
      },
      {
        name: "终摆机芯",
        theme: 5,
        width: 2550,
        par: 68,
        spawn: 117,
        door: 2410,
        hint: "踩亮蓝色光桥再折返。穿过两道摆锯，集齐三把钥匙。",
        guide: "先借肩向左上方取钥匙，回到踏板让搭档守桥。过桥打破金盾，搭升降台去敲绿晶，再从高台下穿。",
        ground: [[-100, 292, 619], [389, 632, 499], [202, 422, 271], [763, 947, 373], [1035, 1272, 560], [1375, 1534, 435, 0, 45, 3.8], [1615, 1864, 286], [1632, 1841, 628], [1966, 2186, 405], [2315, 2650, 321]],
        plate: [1, 505],
        bridge: 3,
        latch: [6, 1755, 2],
        seals: [0],
        keys: [[2, 291], [4, 1178, 0], [7, 1744]],
        guards: [[4, 1178, 1]],
        saws: [[699, 212, 699, 571, 176, 109], [1902, 273, 1902, 669, 181, 33]],
        stars: [[418, 431], [1101, 218], [2231, 207]],
        sign: [0, 236]
      },
      // Molten foundry. Jets have an unambiguous warning phase before ignition.
      {
        name: "熔岩闸口",
        theme: 6,
        width: 2350,
        par: 56,
        spawn: 124,
        door: 2212,
        hint: "喷口闪烁时离远些，火柱熄灭后再通过。避火时可以原地等。",
        guide: "越过第一处喷口，在右边缘借肩上高台。打碎封印，下穿拿星星，再穿过第二处火柱去抢钥匙。",
        ground: [[-100, 301, 615], [389, 788, 484], [886, 1090, 282], [911, 1163, 632], [1270, 1660, 495], [1765, 1971, 360], [2068, 2450, 509]],
        jets: [[1, 579, 203, 82, 7, 242], [4, 1463, 177, 73, 108, 264]],
        keys: [[2, 997], [5, 1865, 0]],
        seals: [0],
        guards: [[5, 1865]],
        stars: [[570, 422], [1010, 567], [1463, 424]],
        sign: [0, 245]
      },
      {
        name: "爆裂矿井",
        theme: 6,
        width: 2520,
        par: 64,
        spawn: 120,
        door: 2387,
        hint: "按 ↓ 传送到左上层。击破金盾后，借弹簧飞向右侧高台。",
        guide: "入环后先向左拿第一把钥匙。右边的火柱会周期喷发。抢下第二把后落到弹簧左侧，向右加速。",
        ground: [[-100, 288, 551], [402, 660, 620], [115, 418, 317], [524, 845, 297], [957, 1201, 411], [1220, 1486, 656], [1530, 1726, 315], [1820, 2208, 542], [2310, 2620, 308]],
        portals: [[1, 575], [2, 336]],
        jets: [[3, 686, 174, 69, 24, 222], [7, 2011, 158, 71, 68, 256]],
        springs: [[5, 1420]],
        keys: [[2, 188], [4, 1051, 0], [6, 1623]],
        guards: [[4, 1051, 1]],
        seals: [2],
        stars: [[452, 188], [1320, 587], [2228, 249]],
        sign: [0, 231]
      },
      {
        name: "火线折返",
        theme: 6,
        width: 2480,
        par: 75,
        spawn: 122,
        door: 2343,
        hint: "越过火柱往左上方跳，敲亮绿晶，再折返取走解锁的钥匙。",
        guide: "一人可以留在绿锁前等同伴开锁。单人可从绿晶岛向左跳过喷口。再借移动岛越过锯轮，沿气流升到门前。",
        ground: [[-101, 292, 601], [395, 609, 479], [311, 521, 251], [723, 1077, 578], [1190, 1398, 457], [924, 1122, 292], [1500, 1665, 327, 42, 0, 3.7], [1785, 2126, 611], [2208, 2580, 347]],
        jets: [[3, 887, 168, 77, 4, 235]],
        latch: [5, 1024, 0],
        saws: [[1737, 215, 1737, 603, 177, 88]],
        vents: [[7, 2062, 226]],
        keys: [[1, 490], [2, 396], [7, 1897, 0]],
        guards: [[7, 1897, 1]],
        seals: [1],
        stars: [[536, 196], [1316, 382], [2062, 433]],
        sign: [0, 235]
      },
      {
        name: "双焰炼狱",
        theme: 6,
        width: 2990,
        par: 82,
        spawn: 116,
        door: 2857,
        hint: "两处喷口交替开火。中间能站稳，先过一处，再看下一处。",
        guide: "先夺盾卫的钥匙，借肩上楼破封印。穿过双喷口，利用升降台接近高岛。下层有弹簧，最后留意摆锯。",
        ground: [[-105, 295, 610], [391, 673, 472], [444, 668, 251], [782, 1316, 561], [1424, 1608, 422, 0, 41, 3.8], [1710, 1902, 294], [1683, 1950, 643], [2050, 2356, 485], [2503, 2664, 338], [2755, 3090, 456]],
        jets: [[3, 922, 165, 80, 44, 259], [3, 1176, 165, 80, 129, 259]],
        springs: [[6, 1875]],
        saws: [[2429, 213, 2429, 547, 167, 55]],
        keys: [[1, 530, 0], [2, 536], [7, 2187, 1]],
        guards: [[1, 530, 1], [7, 2187, 1]],
        seals: [1],
        stars: [[1049, 503], [1800, 230], [2431, 249]],
        sign: [0, 233, 1]
      },
      // Storm palace. Luminous platforms alternate solid and ghost phases.
      {
        name: "星桥明灭",
        theme: 7,
        width: 2640,
        par: 73,
        spawn: 121,
        door: 2505,
        hint: "紫色星桥亮起才能落脚，变橙时即将消失。先看桥下的计时条。",
        guide: "站在起点看准第一座星桥，亮起后接连跳上第二座。打碎高台封印，落到下层夺钥匙。等下一对星桥亮起再走。",
        ground: [[-103, 299, 608], [399, 540, 482], [666, 815, 355], [929, 1167, 299], [957, 1274, 610], [1396, 1556, 478], [1662, 1817, 345], [1940, 2133, 284], [2080, 2274, 615], [2383, 2740, 392]],
        pulses: [[1, 216, 134, 8], [2, 216, 134, 171], [5, 192, 111, 57], [6, 192, 111, 8]],
        keys: [[3, 1047], [4, 1097, 0], [7, 2050]],
        guards: [[4, 1097, 1]],
        seals: [0],
        saws: [[2327, 271, 2327, 645, 181, 126]],
        stars: [[606, 261], [1622, 290], [2184, 551]],
        sign: [0, 239, 1]
      },
      {
        name: "雷暴回路",
        theme: 7,
        width: 2840,
        par: 85,
        spawn: 122,
        door: 2704,
        hint: "紫电停歇时冲过横台，穿越传送环，回到高层解锁。",
        guide: "下层的紫环通往起点上方。在高处敲亮绿晶，向右上移动岛拿钥匙。再回下层穿过电柱，沿气流越过星桥。",
        ground: [[-112, 298, 607], [403, 835, 514], [924, 1267, 624], [144, 407, 308], [535, 753, 270, 37, 0, 4], [881, 1147, 342], [1373, 1670, 458], [1764, 2158, 600], [2269, 2426, 322], [2560, 2940, 464]],
        latch: [3, 222, 0],
        portals: [[2, 1130], [3, 340]],
        jets: [[1, 619, 176, 71, 129, 211], [7, 1907, 159, 65, 103, 246]],
        keys: [[4, 637], [5, 1016, 0], [6, 1554, 1]],
        guards: [[5, 1016], [6, 1554, 1]],
        vents: [[7, 2094, 200]],
        pulses: [[8, 173, 101, 63]],
        stars: [[607, 453], [889, 237], [2588, 188]],
        sign: [0, 238]
      },
      {
        name: "悬空接力",
        theme: 7,
        width: 3140,
        par: 93,
        spawn: 112,
        door: 3007,
        hint: "踩亮蓝桥后向左上叠跳。后半段要连跳两座星桥，留心电柱。",
        guide: "搭档守住踏板后，去取上层的钥匙。过蓝桥抢第二把，升降台带你跳上薄冰。击碎封印后下穿，等星桥亮起。",
        ground: [[-110, 289, 628], [390, 627, 490], [193, 408, 266], [769, 930, 370], [1057, 1322, 568], [1441, 1610, 441, 0, 54, 3.6], [1730, 1900, 317], [1998, 2180, 275], [1970, 2196, 628], [2298, 2424, 510], [2535, 2677, 371], [2777, 3240, 485]],
        plate: [1, 533],
        bridge: 3,
        fragile: [6],
        pulses: [[9, 191, 111, 152], [10, 191, 111, 101]],
        jets: [[11, 2873, 175, 81, 68, 259]],
        saws: [[985, 211, 985, 579, 173, 57], [1661, 223, 1661, 567, 166, 2]],
        keys: [[2, 284], [4, 1171, 0], [7, 2083]],
        guards: [[4, 1171, 1]],
        seals: [2],
        stars: [[707, 266], [1862, 251], [2078, 566]],
        sign: [0, 229, 1]
      },
      {
        name: "天穹终钥",
        theme: 7,
        width: 3780,
        par: 118,
        spawn: 121,
        door: 3640,
        hint: "四把钥匙守着最后的大门。先向左上方叠跳，敲亮绿晶。",
        guide: "绿晶解开第一把钥匙。右侧下层是第一名盾卫，越过双电柱，借气流登上封印岛。踩两座星桥到达第二名盾卫，再叠到高处过门。",
        ground: [[-100, 292, 616], [382, 609, 493], [215, 427, 268], [733, 910, 395, 0, 39, 3.6], [1025, 1238, 307], [1020, 1318, 624], [1432, 1972, 514], [2089, 2340, 640], [2434, 2647, 303], [2450, 2648, 630], [2758, 2900, 504], [3022, 3161, 376], [3268, 3483, 570], [3563, 3880, 335]],
        latch: [2, 301, 0],
        saws: [[668, 187, 668, 581, 185, 92], [3218, 189, 3218, 606, 170, 98]],
        jets: [[6, 1553, 163, 74, 38, 251], [6, 1837, 163, 74, 120, 251]],
        vents: [[7, 2278, 184]],
        pulses: [[10, 174, 97, 31], [11, 174, 97, 154]],
        keys: [[4, 1134], [5, 1190, 0], [8, 2531], [12, 3367, 1]],
        guards: [[5, 1190, 1], [12, 3367, 1]],
        seals: [2],
        stars: [[844, 315], [1697, 445], [2567, 564]],
        sign: [0, 234, 1]
      }
    ];
    themeFor = (i) => levels[i].theme ?? Math.floor(i / 3);
    chapters = [["经典", 0, 9], ["秘境", 9, 15], ["进阶", 15, 21], ["极限", 21, levels.length]];
    chapterFor = (i) => chapters.findIndex(([, a, b]) => i >= a && i < b);
  }
});

// src/game.js
var game_exports = {};
__export(game_exports, {
  STACK_H: () => STACK_H,
  atReturn: () => atReturn,
  clamp: () => clamp,
  create: () => create,
  portalAt: () => portalAt,
  starCount: () => starCount,
  step: () => step
});
function emit(s, type, p, arg) {
  s.events.push([++s.seq, type, Math.round(p.x), Math.round(p.y), arg]);
  if (s.events.length > 12) s.events.shift();
}
function buildPlayer(id, bot, l, n) {
  const x = l.spawn + (n > 2 ? (id - 0.45) * 48 : id * 92);
  return {
    id,
    bot,
    x,
    y: l.ground[0][2],
    vx: 0,
    vy: 0,
    dir: 1,
    g: 0,
    base: -1,
    save: 0,
    step: 0,
    old: 0,
    coy: 6,
    buffer: 0,
    hurt: 0,
    inv: 0,
    hit: 0,
    grab: 0,
    land: 0,
    away: 0,
    warp: 0,
    wait: 0,
    drop: 0,
    spring: 0,
    hold: 0,
    call: 0,
    assist: 0,
    tower: 0,
    wind: 0
  };
}
function initialKey(s, i) {
  const [g, x, e = -1] = levels[s.level].keys[i];
  const plat = s.plats[g];
  return { i, x: x + plat.dx, y: plat.y - 63, g, vx: 0, vy: 0, p: -1, e, done: false, lock: -1, delay: 0, loose: 0 };
}
function create(level = 0, bots = [false, true]) {
  const l = levels[level];
  const s = {
    level,
    width: l.width || W,
    phase: "play",
    tick: 0,
    started: false,
    time: 0,
    hearts: 3,
    stars: 0,
    plate: 0,
    opened: 0,
    players: bots.map((bot, i) => buildPlayer(i, bot, l, bots.length)),
    plats: l.ground.map(([a, b, y]) => ({ a, b, y, dx: 0, mx: 0, my: 0 })),
    guards: l.guards.map(([g, x, armor = 0]) => ({ armor, recoil: 0, x, y: l.ground[g][2], g, dir: -1, vx: 0, step: 0, wind: 0, hit: 0, stun: 0, cool: 28 })),
    events: [],
    seq: 0
  };
  s.keys = l.keys.map((_, i) => initialKey(s, i));
  for (const i of l.seals || []) s.keys[i].seal = 2;
  for (const i of l.fragile || []) s.plats[i].crumble = 0;
  for (const d of l.pulses || []) s.plats[d[0]].ghost = !pulseAt(d, 0).on;
  if (l.latch) s.keys[l.latch[2]].locked = true;
  return s;
}
function updateTerrain(s, l) {
  for (const i of l.fragile || []) {
    const f = s.plats[i], at = { x: (f.a + f.b) / 2, y: f.y };
    if (f.crumble === 0) {
      if (s.players.some((p) => p.g === i && (!p.bot || above(s, p)))) {
        f.crumble = 88;
        emit(s, "splitIce", at);
      }
    } else if (f.crumble < 0) {
      if (++f.crumble === 0) emit(s, "restore", at);
    } else if (--f.crumble === 0) {
      f.crumble = -144;
      emit(s, "shatter", at);
    }
  }
  for (const d of l.pulses || []) {
    const f = s.plats[d[0]];
    f.ghost = !pulseAt(d, s.tick).on;
  }
  if (l.plate) {
    const [g, x] = l.plate;
    const pressed = s.players.some((p) => p.g === g && Math.abs(p.x - x) < 50 && p.base < 0);
    if (pressed && !s.plate) emit(s, "plate", { x, y: s.plats[g].y });
    s.plate = pressed ? 420 : Math.max(s.plate - 1, 0);
  }
  s.plats.forEach((f, i) => {
    const [a, b, y, h = 0, v = 0, period = 1] = l.ground[i];
    if (!h && !v) return;
    const t = Math.sin(s.tick * Math.PI * 2 / 60 / period);
    const dx = h * t;
    f.mx = dx - f.dx;
    f.my = y + v * t - f.y;
    f.dx = dx;
    f.a = a + dx;
    f.b = b + dx;
    f.y += f.my;
  });
}
function walkFloor(s, p) {
  if (p.g < 0) return;
  const f = s.plats[p.g];
  if (f.ghost || f.crumble < 0 || p.g === levels[s.level].bridge && !s.plate) {
    p.g = -1;
    return;
  }
  p.x += f.mx;
  p.y += f.my;
}
function floorBelow(s, p, oy, skip = -1) {
  if (p.vy < 0) return -1;
  let hit2 = -1, min = Infinity;
  s.plats.forEach((f, i) => {
    if (f.ghost || f.crumble < 0 || skip === i || i === levels[s.level].bridge && s.plate === 0) return;
    if (p.x >= f.a - 7 && p.x <= f.b + 7 && oy <= f.y - f.my + 2 && p.y >= f.y - 0.1 && f.y < min) {
      min = f.y;
      hit2 = i;
    }
  });
  return hit2;
}
function resetKey(s, k) {
  Object.assign(k, initialKey(s, k.i));
  emit(s, "resetKey", k);
}
function take(s, k, p) {
  k.p = p.id;
  k.e = k.g = -1;
  k.delay = 0;
  k.loose = 0;
  emit(s, "key", p, p.id);
}
function toss(s, p, k, forced) {
  k.x = p.x;
  k.y = p.y - 49;
  k.p = k.e = k.g = -1;
  k.lock = p.id;
  k.delay = forced ? 36 : 20;
  k.loose = 1;
  k.vx = forced ? -p.dir * 135 : p.dir * 415;
  k.vy = forced ? -300 : -480;
  if (!forced) {
    const peer = s.players.find((q) => q !== p && (q.x - p.x) * p.dir > 0 && dist(q, p) < 330);
    if (peer) {
      k.vx = (peer.x - p.x) / 0.5;
      k.vy = (peer.y - p.y + 6) / 0.5 - 355;
    }
  }
  emit(s, "throw", p);
}
function grab(s, p) {
  if (p.grab > 0 || p.hurt) return;
  p.grab = 21;
  const enemy = s.keys.find((k) => k.e >= 0 && near(s.guards[k.e], p, 104, 75));
  if (enemy) {
    const guard = s.guards[enemy.e];
    p.dir = Math.sign(guard.x - p.x) || p.dir;
    if (guard.armor || guard.recoil) emit(s, "armored", guard, p.id);
    else if (guard.stun) {
      take(s, enemy, p);
      guard.stun = Math.max(60, guard.stun);
    } else emit(s, "block", guard);
    return;
  }
  const free = s.keys.find((k) => !k.done && k.e < 0 && k.p < 0 && Math.abs(p.x - k.x) < 112 && Math.abs(k.y - p.y + 43) < 75);
  if (free) {
    if (free.locked) emit(s, "locked", free, p.id);
    else if (free.seal) emit(s, "sealed", free, p.id);
    else take(s, free, p);
    return;
  }
  const held = own(s, p);
  if (held.length) {
    toss(s, p, held[0], false);
    return;
  }
  const other = s.keys.find((k) => k.p >= 0 && near(s.players[k.p], p, 100, 107));
  if (other) {
    take(s, other, p);
    return;
  }
  emit(s, "reach", p, p.id);
}
function hit(s, p) {
  if (p.hit || p.hurt) return;
  p.hit = 25;
  emit(s, "swing", p, p.id);
  const latch = levels[s.level].latch;
  if (latch && !p.bot && s.keys[latch[2]].locked) {
    const [g, x, i] = latch, y = s.plats[g].y;
    if (Math.abs(p.x - x) < 100 && Math.abs(p.y - y) < 76) {
      p.dir = Math.sign(x - p.x) || p.dir;
      s.keys[i].locked = false;
      emit(s, "release", { x, y }, p.id);
      emit(s, "unseal", s.keys[i], p.id);
      return;
    }
  }
  if (!p.bot && s.keys.some((k) => k.locked && Math.abs(k.x - p.x) < 108 && Math.abs(k.y - p.y + 43) < 73)) {
    emit(s, "locked", p, p.id);
    return;
  }
  const seal = s.keys.find((k) => k.seal && Math.abs(p.x - k.x) < 112 && Math.abs(k.y - p.y + 45) < 67);
  if (seal) {
    p.dir = Math.sign(seal.x - p.x) || p.dir;
    seal.seal--;
    emit(s, seal.seal ? "crack" : "unseal", seal, p.id);
    return;
  }
  const guard = s.guards.filter((e) => near(e, p, 108, 73)).sort((a, b) => dist(a, p) - dist(b, p))[0];
  if (!guard) return;
  p.dir = Math.sign(guard.x - p.x) || p.dir;
  if (guard.armor) {
    guard.armor = 0;
    guard.recoil = 64;
    guard.wind = guard.hit = 0;
    guard.cool = 89;
    guard.vx = p.dir * 138;
    emit(s, "smash", guard, p.id);
    return;
  }
  guard.recoil = 0;
  guard.stun = 129;
  guard.wind = guard.hit = 0;
  guard.vx = p.dir * 206;
  guard.cool = 155;
  emit(s, "punch", guard, p.dir);
}
function detach(s, p) {
  if (p.base < 0) return;
  const b = s.players[p.base];
  if (!p.bot && b.bot && b.base >= 0) {
    let part = b;
    while (part.bot && part.base >= 0) {
      const next = s.players[part.base];
      part.base = -1;
      part.vx = part.id % 2 ? -155 : 155;
      part.wait = 18;
      part = next;
    }
  }
  p.tower = 0;
  b.wait = 24;
  p.base = -1;
  p.vx = b.vx;
  p.vy = b.vy;
  p.coy = 5;
}
function split(s, p) {
  const up = above(s, p);
  if (up) {
    detach(s, up);
    up.vy = -248;
  }
  detach(s, p);
}
function hurt(s, p, fall = false, dir = 0) {
  if (!fall && p.inv) return;
  split(s, p);
  if (!p.bot && (!fall || p.inv < 65)) {
    s.hearts--;
    emit(s, fall ? "fall" : "ouch", p, p.id);
    if (s.hearts <= 0) {
      s.phase = "lost";
      s.hearts = 0;
      return;
    }
  }
  p.hurt = fall ? 0 : 20;
  p.inv = fall ? 100 : 110;
  if (fall) {
    const g = p.save, f = s.plats[g];
    p.x = clamp(g ? f.a + 53 : levels[s.level].spawn, 50, s.width - 40);
    p.y = f.y;
    p.g = g;
    p.vx = p.vy = p.drop = p.buffer = p.wind = 0;
    emit(s, "warp", p, p.id);
  } else {
    p.vx = dir * 300;
    p.vy = -310;
    p.g = -1;
    for (const k of own(s, p)) toss(s, p, k, true);
  }
}
function teleport(s, b, p) {
  b.g = p.g;
  b.save = p.save;
  b.x = p.x;
  b.y = p.y;
  b.vx = b.vy = 0;
  b.warp = 90;
  b.hold = 0;
  b.away = 0;
  b.hurt = 0;
  b.inv = 32;
  emit(s, "warp", b, b.id);
}
function stack(s, p) {
  if (p.base >= 0) {
    detach(s, p);
    p.vy = -95;
    p.vx = p.dir * 141;
    return;
  }
  if (above(s, p)) {
    split(s, p);
    return;
  }
  let b = s.players.filter((q) => q !== p && !q.hurt && q.base < 0 && (!q.bot || above(s, q)) && near(q, p, 114, 115)).sort((a, b2) => Number(!!above(s, b2)) - Number(!!above(s, a)) || dist(a, p) - dist(b2, p))[0];
  while (b && above(s, b)) b = above(s, b);
  if (!b) {
    b = s.players.find((q) => q.bot && !q.hold && !above(s, q) && q.base < 0) || s.players.find((q) => q.bot && !above(s, q) && q.base < 0);
    if (b && p.g >= 0) {
      if (dist(b, p) > 80 || b.g !== p.g) teleport(s, b, p);
      b.x = p.x;
      b.y = p.y;
      b.vx = p.vx;
      b.dir = p.dir;
      b.hold = 0;
    } else if (p.g < 0) {
      p.call = 14;
      return;
    }
  }
  if (!b) {
    emit(s, "need", p);
    return;
  }
  p.tower = 0;
  p.base = b.id;
  p.x = b.x;
  p.g = -1;
  p.y = b.y - STACK_H;
  p.assist = 0;
  p.vy = 0;
  p.coy = 8;
  p.call = 0;
  emit(s, "stack", p, p.id);
}
function extendTower(s, p) {
  if (p.bot || p.base < 0 || !(p.old & B.STACK) || !s.players[p.base].bot) {
    p.tower = 0;
    return;
  }
  if (++p.tower % 24 || p.y < 258) return;
  let root = s.players[p.base];
  while (root.base >= 0) root = s.players[root.base];
  if (root.g < 0 || !root.bot) return;
  const spare = s.players.find((q) => q.bot && q.base < 0 && !q.hold && !above(s, q));
  if (!spare) return;
  teleport(s, spare, root);
  spare.base = p.base;
  spare.g = -1;
  p.base = spare.id;
  emit(s, "stack", p, p.id);
}
function botInput(s, p, l) {
  const rider = above(s, p);
  if (rider) return 0;
  const team = s.players.filter((a) => !a.bot);
  const leader = team[(p.id - 1 + team.length) % team.length];
  if (!leader || p.hurt) return 0;
  if (p.wait > 0) return 0;
  let mask = 0;
  const dx = leader.x - p.x;
  const plate = l.plate;
  const wantsPlate = plate && (leader.g === plate[0] || leader.x > plate[1] + 40 || s.plate > 1);
  if (wantsPlate && !s.opened && p.id === s.players.find((a) => a.bot)?.id) {
    if (p.g === plate[0]) {
      const d = plate[1] - p.x;
      p.hold = Math.abs(d) < 42 ? 1 : 0;
      return Math.abs(d) > 10 ? d > 0 ? B.RIGHT : B.LEFT : 0;
    } else if (leader.g === plate[0] && Math.abs(leader.x - plate[1]) < 91 && p.warp === 0) {
      teleport(s, p, leader);
      return 0;
    }
  }
  p.hold = 0;
  const target = s.guards.find((e) => near(e, p, 87, 62) && !e.stun && near(e, leader, 165, 96));
  if (target && !p.hit) mask |= B.HIT;
  if (own(s, p).length && near(leader, p, 90, 90) && !leader.hurt) take(s, own(s, p)[0], leader);
  if (leader.g >= 0 && p.g !== leader.g) p.away++;
  else if (leader.g === p.g) p.away = 0;
  if (!p.warp && leader.g >= 0 && (dist(leader, p) > 490 || p.away > 80 || p.y > 745)) {
    teleport(s, p, leader);
    return 0;
  }
  const go = dx > 0 ? B.RIGHT : B.LEFT;
  if (p.g === leader.g && p.g >= 0) {
    const otherBots = s.players.filter((a) => a.bot && !a.hold);
    if (otherBots.length > 1) {
      const f = s.plats[p.g], left = Math.max(24, f.a + 16), right = Math.min(s.width - 24, f.b - 16);
      const space = Math.min(68, (right - left) / otherBots.length);
      const spots = [];
      for (let k = 1; k <= otherBots.length + 1; k++) {
        for (const d of [-leader.dir, leader.dir]) {
          const spot = leader.x + space * d * k;
          if (spot >= left && spot <= right) spots.push(spot);
        }
      }
      const dest = spots[otherBots.indexOf(p)] ?? clamp(leader.x + (p.id % 2 ? 1 : -1) * space, left, right);
      if (Math.abs(dest - p.x) > 14) mask |= dest > p.x ? B.RIGHT : B.LEFT;
      else p.dir = leader.dir;
      return mask;
    }
    if (Math.abs(dx) > 92) mask |= go;
    else if (Math.abs(dx) < 47) {
      const f = s.plats[p.g], d = dx > 0 ? -1 : 1;
      if (p.x + d * 68 > f.a + 16 && p.x + d * 68 < f.b - 16) mask |= d > 0 ? B.RIGHT : B.LEFT;
    } else p.dir = leader.dir;
  } else if (p.g >= 0) {
    const f = s.plats[p.g], edge = dx > 0 ? f.b - p.x : p.x - f.a;
    if (Math.abs(dx) > 35) mask |= go;
    if (edge < 57 && Math.abs(dx) > 43 || leader.g >= 0 && leader.y < p.y - 32 && Math.abs(dx) < 200) mask |= B.JUMP;
  } else if (Math.abs(dx) > 47) mask |= go;
  return mask;
}
function atReturn(s, p) {
  const l = levels[s.level];
  return !!(l.width && !s.opened && p.g >= 0 && Math.abs(p.x - l.door) < 81 && l.ground[p.g][0] <= l.door && l.ground[p.g][1] >= l.door);
}
function returnToStart(s, p, l) {
  if (!atReturn(s, p)) return false;
  split(s, p);
  emit(s, "portal", p, p.id);
  p.x = l.spawn;
  p.y = s.plats[0].y;
  p.g = p.save = p.vx = p.vy = p.buffer = p.drop = p.wind = 0;
  p.coy = 6;
  p.inv = 60;
  emit(s, "return", p, p.id);
  return true;
}
function portalAt(s, p) {
  return levels[s.level].portals?.findIndex(([g, x]) => p.g === g && Math.abs(p.x - x) < 57) ?? -1;
}
function throughPortal(s, p, l) {
  const i = portalAt(s, p);
  if (i < 0) return false;
  const [dest, x] = l.portals[1 - i];
  emit(s, "portal", p, p.id);
  p.x = x;
  p.y = s.plats[dest].y;
  p.g = dest;
  p.vx = p.vy = p.buffer = p.drop = 0;
  p.coy = 6;
  p.inv = 24;
  emit(s, "portal", p, p.id);
  return true;
}
function applyWind(s, p, l) {
  const vent = l.vents?.find(([g, x, top]) => Math.abs(p.x - x) <= 59 && p.y > top - 3 && p.y <= s.plats[g].y + 13);
  if (!vent) {
    p.wind = 0;
    return;
  }
  const diff = p.y - vent[2];
  if (!p.wind && !p.bot) emit(s, "gust", p, p.id);
  p.wind = 1;
  p.g = -1;
  p.coy = p.drop = 0;
  p.vy = -clamp(diff * 8, 0, 530);
}
function movePlayer(s, p, m, press, l) {
  if (p.hurt) {
    m = 0;
    p.buffer = 0;
  }
  if (press & B.JUMP) p.buffer = 8;
  if (!p.hurt && press & B.DOWN && (throughPortal(s, p, l) || returnToStart(s, p, l))) return;
  if (p.base >= 0) {
    const base = s.players[p.base];
    if (p.buffer) {
      if (!base.bot) {
        base.assist = 1;
        emit(s, "relay", base, base.id);
      }
      detach(s, p);
      p.vy = -JUMP - 30;
      p.coy = p.buffer = 0;
      emit(s, "boost", p, p.id);
    } else {
      p.dir = m & B.RIGHT ? 1 : m & B.LEFT ? -1 : base.dir;
      p.vx = base.vx;
      p.vy = base.vy;
      p.x = base.x;
      p.y = base.y - STACK_H;
      p.g = -1;
      return;
    }
  }
  const rider = above(s, p);
  let dx = Number(!!(m & B.RIGHT)) - Number(!!(m & B.LEFT));
  if (p.bot && rider) {
    let driver = rider;
    while (driver.bot && above(s, driver)) driver = above(s, driver);
    dx = Number(!!(driver.old & B.RIGHT)) - Number(!!(driver.old & B.LEFT));
  }
  if (dx && p.hit < 16) p.dir = dx;
  const f = p.g >= 0 ? s.plats[p.g] : null;
  if (f) p.coy = 7;
  if (!p.hurt) p.vx = towards(p.vx, dx * SPEED * (rider ? 0.78 : 1), STEP * (f ? dx ? 3600 : 4200 : dx ? 2260 : 1900));
  if (p.buffer && p.coy > 0 && !p.hurt) {
    p.vy = p.assist ? -1040 : -JUMP;
    p.g = -1;
    p.coy = p.buffer = p.land = 0;
    emit(s, p.assist ? "boost" : "jump", p, p.id);
    p.assist = 0;
  } else if (p.buffer) p.buffer--;
  if (p.coy) p.coy--;
  if (press & B.DOWN && f && s.plats.some((o) => o.y > p.y + 50 && p.x > o.a - 5 && p.x < o.b + 5)) {
    p.drop = p.g + 1;
    p.g = -1;
    p.coy = 0;
    p.y += 4;
  }
  p.x = clamp(p.x + p.vx * STEP, 21, s.width - 21);
  p.step += Math.abs(p.vx) * STEP / 17;
  if (p.g >= 0 && (p.x < f.a - 7 || p.x > f.b + 7)) p.g = -1;
  if (p.g < 0) {
    const oy = p.y;
    p.vy = Math.min(1100, p.vy + GRAV * STEP);
    p.y += p.vy * STEP;
    if (p.drop && p.y > s.plats[p.drop - 1].y + 15) p.drop = 0;
    const ground = floorBelow(s, p, oy, p.drop - 1);
    if (ground >= 0) {
      if (p.vy > 275) {
        p.land = 8;
        emit(s, "land", p, p.id);
      }
      p.g = ground;
      p.y = s.plats[ground].y;
      p.vy = 0;
      p.coy = 7;
      p.drop = 0;
    }
    if (p.y > 861) {
      if (p.bot) {
        const leader = s.players.find((q) => !q.bot && q.g >= 0);
        if (leader) {
          teleport(s, p, leader);
          return;
        }
      }
      hurt(s, p, true);
      return;
    }
  }
  if (l.vents) applyWind(s, p, l);
  if (p.g >= 0) {
    if (!l.pulses?.some((d) => d[0] === p.g) && !l.fragile?.includes(p.g) && p.g !== l.bridge && !s.guards.some((e) => e.g === p.g) && !l.springs?.some((a) => a[0] === p.g)) p.save = p.g;
    const spring = l.springs?.find(([g, x]) => p.g === g && Math.abs(p.x - x - s.plats[g].dx) < 43);
    if (spring && !p.spring) {
      p.g = -1;
      p.vy = -1260;
      p.coy = p.buffer = 0;
      p.spring = 20;
      emit(s, "spring", p, p.id);
    }
  }
}
function guards(s) {
  for (const e of s.guards) {
    walkFloor(s, e);
    const f = s.plats[e.g], left = f.a + 30, right = f.b - 30;
    if (e.cool > 0) e.cool--;
    if (e.hit > 0) e.hit--;
    if (e.stun || e.recoil) {
      if (e.stun) e.stun--;
      else e.recoil--;
      e.x += e.vx * STEP;
      e.vx *= 0.915;
    } else if (e.wind > 0) {
      if (!--e.wind) {
        e.hit = 14;
        e.cool = 93;
        emit(s, "strike", e, e.dir);
        for (const p of s.players) {
          if (near(p, e, 94, 68) && (p.x - e.x) * e.dir > -31 && !p.bot) hurt(s, p, false, e.dir);
        }
      }
    } else if (!e.hit) {
      const target = s.players.filter((p) => !p.bot && !p.inv && near(p, e, 188, 76)).sort((a, b) => dist(e, a) - dist(e, b))[0];
      if (target) {
        e.dir = Math.sign(target.x - e.x) || e.dir;
        if (!e.cool && target.vy >= 0 && Math.abs(target.x - e.x) < 80) e.wind = 31;
      }
      e.vx = e.dir * (target ? 108 : 48);
      if (!target && (!s.started || e.x <= left || e.x >= right)) {
        if (e.x <= left) e.dir = 1;
        if (e.x >= right) e.dir = -1;
        if (!s.started) e.vx = 0;
      }
      if (target && Math.abs(target.x - e.x) < 52) e.vx = 0;
      e.x += e.vx * STEP;
      e.step += Math.abs(e.vx) * STEP / 14;
    }
    e.x = clamp(e.x, left, right);
  }
}
function updateKeys(s, l) {
  const doorY = l.ground.find(([a, b]) => l.door >= a && l.door <= b)[2];
  for (const k of s.keys) {
    if (k.done) continue;
    if (k.delay > 0) k.delay--;
    if (k.e >= 0) {
      const e = s.guards[k.e];
      k.x = e.x;
      k.y = e.y - 106;
      continue;
    }
    if (k.p >= 0) {
      const p = s.players[k.p];
      k.x = p.x;
      k.y = p.y - 98;
      if (p.g >= 0 && Math.abs(p.x - l.door) < 64 && Math.abs(p.y - doorY) < 24) {
        k.done = true;
        k.p = -1;
        const last2 = s.keys.every((k2) => k2.done);
        if (last2) {
          s.opened = s.tick;
          emit(s, "open", p);
        } else emit(s, "part", p);
      }
      continue;
    }
    if (k.g >= 0) walkFloor(s, k);
    if (k.g < 0) {
      const oy = k.y;
      k.vy += 1430 * STEP;
      k.y += k.vy * STEP;
      k.x += k.vx * STEP;
      if (k.x < 22 || k.x > s.width - 22) {
        k.x = clamp(k.x, 22, s.width - 22);
        k.vx *= -0.3;
      }
      const g = floorBelow(s, k, oy);
      if (g >= 0) {
        k.g = g;
        k.y = s.plats[g].y - 43;
        k.vy = k.vx = 0;
      }
      if (k.y > 815) {
        resetKey(s, k);
        continue;
      }
    }
    if (k.loose && ++k.loose > 790) {
      resetKey(s, k);
      continue;
    }
    if (k.loose > 18) {
      const e = s.guards.findIndex((e2) => !e2.stun && near(e2, k, 46, 74) && !s.keys.some((a) => a.e === s.guards.indexOf(e2)));
      if (e >= 0) {
        k.e = e;
        emit(s, "stolen", s.guards[e]);
        continue;
      }
    }
    if (k.seal || k.locked) continue;
    const collector = s.players.find((p) => !p.hurt && (!p.bot || k.loose) && !(k.delay && k.lock === p.id) && Math.abs(p.x - k.x) < 45 && Math.abs(p.y - 42 - k.y) < 56);
    if (collector) take(s, k, collector);
  }
  if (s.opened && s.tick - s.opened >= 54) {
    s.phase = "won";
    emit(s, "win", { x: l.door, y: doorY - 60 });
  }
}
function step(s, inputs) {
  if (s.phase !== "play") return;
  const l = levels[s.level];
  if (!s.started && s.players.some((p) => !p.bot && inputs[p.id])) s.started = true;
  if (!s.started) return;
  s.tick++;
  if (s.opened) {
    updateKeys(s, l);
    return;
  }
  s.time++;
  updateTerrain(s, l);
  const presses = [];
  for (const p of s.players) {
    walkFloor(s, p);
    for (const name of ["hurt", "inv", "hit", "grab", "land", "warp", "wait", "spring"]) if (p[name]) p[name]--;
    const m = p.bot ? botInput(s, p, l) : inputs[p.id] || 0;
    presses[p.id] = m & ~p.old;
    p.old = m;
  }
  for (const p of s.players) {
    if (p.hurt) continue;
    const pr = presses[p.id];
    if (p.call) p.call--;
    if (pr & B.STACK || p.call && p.g >= 0) stack(s, p);
    if (s.players.length > 2) extendTower(s, p);
    if (pr & B.HIT) hit(s, p);
    if (pr & B.GRAB) grab(s, p);
  }
  const depth = (p) => p.base < 0 ? 0 : 1 + depth(s.players[p.base]);
  const order = [...s.players].sort((a, b) => depth(a) - depth(b));
  for (const p of order) {
    movePlayer(s, p, p.old, presses[p.id], l);
    if (s.phase !== "play") return;
    const impact = danger(s, l, p);
    if (impact) {
      hurt(s, p, false, impact);
      if (s.phase !== "play") return;
    }
    if (!p.bot) l.stars.forEach(([x, y], i) => {
      if (!(s.stars & 1 << i) && Math.hypot(p.x - x, p.y - 42 - y) < 53) {
        s.stars |= 1 << i;
        emit(s, "star", { x, y }, i);
      }
    });
  }
  guards(s);
  if (s.phase === "play") updateKeys(s, l);
}
var clamp, STACK_H, SPEED, GRAV, JUMP, dist, towards, above, near, own, starCount;
var init_game = __esm({
  "src/game.js"() {
    init_traps();
    init_levels();
    clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    STACK_H = 79;
    SPEED = 361;
    GRAV = 1900;
    JUMP = 842;
    dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    towards = (x, t, d) => x < t ? Math.min(x + d, t) : Math.max(x - d, t);
    above = (s, p) => s.players.find((q) => q.base === p.id);
    near = (a, b, dx, dy) => Math.abs(a.x - b.x) < dx && Math.abs(a.y - b.y) < dy;
    own = (s, p) => s.keys.filter((k) => k.p === p.id);
    starCount = (s) => ((s.stars & 1) > 0) + ((s.stars & 2) > 0) + ((s.stars & 4) > 0);
  }
});

// src/server.cjs
var http = require("node:http");
var crypto = require("node:crypto");
var os = require("node:os");
var path = require("node:path");
var fs = require("node:fs");
var { WebSocketServer, WebSocket } = require_ws();
var { create: create2, step: step2 } = (init_game(), __toCommonJS(game_exports));
var { levels: levels2 } = (init_levels(), __toCommonJS(levels_exports));
var PORT = Number(process.env.PORT || 41736);
var HOST = process.env.HOST || "0.0.0.0";
var html = fs.readFileSync(path.join(__dirname, "叠跃小队.html"));
var rooms = /* @__PURE__ */ new Map();
var send = (socket, obj) => {
  if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(obj));
};
var valid = (n) => Number.isInteger(n) && n >= 0 && n < levels2.length;
function addresses() {
  return Object.entries(os.networkInterfaces()).filter(([name]) => !/^utun|^docker|^bridge|^veth/i.test(name)).flatMap(([, ifs]) => ifs.filter((a) => a.family === "IPv4" && !a.internal)).map((a) => a.address).filter((ip) => /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/.test(ip)).sort((a, b) => Number(b.startsWith("192.168.")) - Number(a.startsWith("192.168."))).map((ip) => "http://" + ip + ":" + PORT);
}
var app = http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  if ((req.method === "GET" || req.method === "HEAD") && (url === "/" || url === "/index.html" || url === "/game")) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Content-Length": html.length });
    return res.end(req.method === "HEAD" ? void 0 : html);
  }
  res.writeHead(404);
  res.end();
});
var ws = new WebSocketServer({ noServer: true, perMessageDeflate: false, maxPayload: 2048 });
app.on("upgrade", (req, socket, head) => {
  let ok = false;
  try {
    const origin = new URL(req.headers.origin);
    ok = req.url === "/play" && ["http:", "https:"].includes(origin.protocol) && origin.host === req.headers.host;
  } catch {
  }
  if (!ok || ws.clients.size >= 120) return socket.destroy();
  ws.handleUpgrade(req, socket, head, (client) => ws.emit("connection", client, req));
});
function announce(room) {
  for (const client of room.clients) {
    send(client, {
      type: "room",
      code: room.code,
      id: client.id,
      host: room.owner.id,
      gen: room.gen,
      roster: room.s.players.map((p) => p.bot),
      urls: client.urls
    });
  }
  broadcast(room);
}
function broadcast(room) {
  const msg = JSON.stringify({ type: "frame", gen: room.gen, s: room.s }, (k, v) => typeof v === "number" && !Number.isInteger(v) ? Math.round(v * 100) / 100 : v);
  for (const client of room.clients) {
    if (client.readyState === WebSocket.OPEN && client.bufferedAmount < 128e3) client.send(msg);
  }
}
function setStage(room, id) {
  const flags = room.s.players.map((p) => p.bot);
  room.s = create2(id, flags);
  room.gen++;
  for (const c of room.clients) c.held = c.queue = 0;
  announce(room);
}
function join(client, data) {
  let room;
  if (data.type === "create") {
    if (rooms.size >= 60) return send(client, { type: "error", msg: "房间已满，请稍后再试" });
    let code;
    do {
      code = String(crypto.randomInt(1e5, 1e6));
    } while (rooms.has(code));
    const bots = Number.isInteger(data.bots) && data.bots >= 1 && data.bots <= 3 ? data.bots : 1;
    room = { code, owner: client, s: create2(valid(data.level) ? data.level : 0, [false, ...Array(bots).fill(true)]), clients: /* @__PURE__ */ new Set(), gen: 1 };
    rooms.set(code, room);
    client.id = 0;
  } else {
    room = rooms.get(data.code);
    if (!room) return send(client, { type: "error", msg: "找不到房间，请确认房间号和服务器地址" });
    if (room.clients.size >= 4) return send(client, { type: "error", msg: "这个房间已经有 4 位玩家了" });
    const bot = room.s.players.find((p) => p.bot);
    if (bot) {
      client.id = bot.id;
      bot.bot = false;
      bot.hold = 0;
      bot.old = 0;
    } else {
      const s = room.s;
      client.id = s.players.length;
      const next = create2(s.level, Array(client.id + 1).fill(false)).players[client.id];
      const anchor = s.players.find((p) => p.g >= 0);
      if (anchor && s.started) {
        next.x = anchor.x;
        next.y = anchor.y;
        next.g = anchor.g;
        next.save = anchor.save;
        next.inv = 60;
      }
      s.players.push(next);
    }
  }
  client.room = room;
  room.clients.add(client);
  announce(room);
}
ws.on("connection", (client, req) => {
  client.alive = true;
  client.held = client.queue = 0;
  client.last = Date.now();
  client.urls = HOST === "0.0.0.0" && /^(localhost|127\.0\.0\.1|\[::1\])(:|$)/.test(req.headers.host) ? addresses() : [];
  client.on("pong", () => client.alive = true);
  client.on("error", () => client.terminate());
  client.on("close", () => {
    const room = client.room;
    if (!room) return;
    room.clients.delete(client);
    if (!room.clients.size) {
      rooms.delete(room.code);
      return;
    }
    if (room.owner === client) room.owner = room.clients.values().next().value;
    const p = room.s.players[client.id];
    p.bot = true;
    p.old = 0;
    p.base = -1;
    p.away = 85;
    for (const q of room.s.players) if (q.base === p.id) {
      q.base = -1;
      q.coy = 6;
    }
    announce(room);
  });
  client.on("message", (raw) => {
    let data;
    try {
      data = JSON.parse(raw.toString());
    } catch {
      return;
    }
    if (!data || typeof data !== "object") return;
    const room = client.room;
    if (!room) {
      if (data.type === "create" || data.type === "join") join(client, data);
      return;
    }
    if (data.type === "input" && data.gen === room.gen && Number.isInteger(data.mask)) {
      client.last = Date.now();
      client.held = data.mask & 127;
      client.queue |= client.held;
    }
    if (data.type === "stage" && client === room.owner && valid(data.id)) setStage(room, data.id);
    if (data.type === "ping") send(client, { type: "pong" });
  });
});
var tick = 0;
var last = performance.now();
var pending = 0;
setInterval(() => {
  const t = performance.now();
  pending += Math.min(150, t - last);
  last = t;
  while (pending >= 1e3 / 60) {
    pending -= 1e3 / 60;
    tick++;
    for (const room of rooms.values()) {
      const controls = [], before = room.s.phase;
      for (const c of room.clients) {
        if (Date.now() - c.last > 1200) c.held = c.queue = 0;
        controls[c.id] = c.held | c.queue;
        c.queue = 0;
      }
      step2(room.s, controls);
      if (before !== room.s.phase || tick % 60 === 0 || room.s.started && room.s.phase === "play" && tick % 2 === 0) broadcast(room);
    }
  }
}, 8).unref();
setInterval(() => {
  for (const c of ws.clients) {
    if (!c.alive || !c.room && Date.now() - c.last > 15e3) c.terminate();
    else {
      c.alive = false;
      c.ping();
    }
  }
}, 15e3).unref();
app.on("error", (e) => {
  console.error(e.code === "EADDRINUSE" ? "端口已被使用。如果游戏已启动，请直接打开 http://127.0.0.1:" + PORT : "无法启动联机服务 " + e.message);
  process.exitCode = 1;
});
app.listen(PORT, HOST, () => {
  console.log("\n  叠跃小队  /  火柴人浮岛冒险\n\n  本机地址   http://127.0.0.1:" + PORT);
  if (HOST === "0.0.0.0") for (const url of addresses()) console.log("  局域网     " + url);
  console.log("\n  在游戏里点「联机组队」创建房间，将邀请链接发给队友。\n  保持此窗口开启，按 Control + C 关闭服务。\n");
});
if (process.argv.includes("--open") && !process.argv.includes("--no-open") && process.platform === "darwin") {
  app.once("listening", () => {
    require("node:child_process").execFile("/usr/bin/open", ["http://127.0.0.1:" + PORT + "/"], (err) => {
      if (err) console.log("请在浏览器中打开上方本机地址。");
    });
  });
}
