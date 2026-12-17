// ============================================================================
// STUDIO 3D — Shared Zero-Dependency WebGL2 PBR, Procedural Textures,
// Sky Dome IBL, Soft PCF Shadows & Sculpted Mesh Library
// ============================================================================
(function (global) {
  'use strict';

  const M4 = {
    create() { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
    multiply(o, a, b) {
      const a00=a[0],a01=a[1],a02=a[2],a03=a[3],a10=a[4],a11=a[5],a12=a[6],a13=a[7];
      const a20=a[8],a21=a[9],a22=a[10],a23=a[11],a30=a[12],a31=a[13],a32=a[14],a33=a[15];
      for (let i = 0; i < 4; i++) {
        const b0=b[i*4], b1=b[i*4+1], b2=b[i*4+2], b3=b[i*4+3];
        o[i*4]   = b0*a00 + b1*a10 + b2*a20 + b3*a30;
        o[i*4+1] = b0*a01 + b1*a11 + b2*a21 + b3*a31;
        o[i*4+2] = b0*a02 + b1*a12 + b2*a22 + b3*a32;
        o[i*4+3] = b0*a03 + b1*a13 + b2*a23 + b3*a33;
      }
      return o;
    },
    perspective(o, fovy, asp, n, f) {
      const s = 1 / Math.tan(fovy * 0.5), nf = 1 / (n - f);
      o.fill(0);
      o[0] = s / asp; o[5] = s; o[10] = (f + n) * nf; o[11] = -1; o[14] = 2 * f * n * nf;
      return o;
    },
    ortho(o, l, r, b, t, n, f) {
      const lr = 1 / (l - r), bt = 1 / (b - t), nf = 1 / (n - f);
      o.fill(0);
      o[0] = -2 * lr; o[5] = -2 * bt; o[10] = 2 * nf;
      o[12] = (l + r) * lr; o[13] = (t + b) * bt; o[14] = (f + n) * nf; o[15] = 1;
      return o;
    },
    lookAt(o, e, t, u) {
      let zx = e[0]-t[0], zy = e[1]-t[1], zz = e[2]-t[2], l = Math.hypot(zx, zy, zz) || 1;
      zx /= l; zy /= l; zz /= l;
      let xx = u[1]*zz - u[2]*zy, xy = u[2]*zx - u[0]*zz, xz = u[0]*zy - u[1]*zx;
      l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
      const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
      o[0]=xx; o[1]=yx; o[2]=zx; o[3]=0;
      o[4]=xy; o[5]=yy; o[6]=zy; o[7]=0;
      o[8]=xz; o[9]=yz; o[10]=zz; o[11]=0;
      o[12]=-(xx*e[0]+xy*e[1]+xz*e[2]);
      o[13]=-(yx*e[0]+yy*e[1]+yz*e[2]);
      o[14]=-(zx*e[0]+zy*e[1]+zz*e[2]);
      o[15]=1;
      return o;
    },
    compose(o, tx, ty, tz, rx, ry, rz, sx, sy, sz) {
      const cx=Math.cos(rx), sxr=Math.sin(rx), cy=Math.cos(ry), syr=Math.sin(ry), cz=Math.cos(rz), szr=Math.sin(rz);
      o[0]=(cy*cz+syr*sxr*szr)*sx; o[1]=(cx*szr)*sx; o[2]=(-syr*cz+cy*sxr*szr)*sx; o[3]=0;
      o[4]=(-cy*szr+syr*sxr*cz)*sy; o[5]=(cx*cz)*sy; o[6]=(syr*szr+cy*sxr*cz)*sy; o[7]=0;
      o[8]=(syr*cx)*sz; o[9]=(-sxr)*sz; o[10]=(cy*cx)*sz; o[11]=0;
      o[12]=tx; o[13]=ty; o[14]=tz; o[15]=1;
      return o;
    },
    composeQuat(o, tx, ty, tz, qx, qy, qz, qw, sx, sy, sz) {
      const x2=qx+qx, y2=qy+qy, z2=qz+qz;
      const xx=qx*x2, xy=qx*y2, xz=qx*z2, yy=qy*y2, yz=qy*z2, zz=qz*z2, wx=qw*x2, wy=qw*y2, wz=qw*z2;
      o[0]=(1-(yy+zz))*sx; o[1]=(xy+wz)*sx; o[2]=(xz-wy)*sx; o[3]=0;
      o[4]=(xy-wz)*sy; o[5]=(1-(xx+zz))*sy; o[6]=(yz+wx)*sy; o[7]=0;
      o[8]=(xz+wy)*sz; o[9]=(yz-wx)*sz; o[10]=(1-(xx+yy))*sz; o[11]=0;
      o[12]=tx; o[13]=ty; o[14]=tz; o[15]=1;
      return o;
    },
    invert(out, a) {
      const a00=a[0],a01=a[1],a02=a[2],a03=a[3],a10=a[4],a11=a[5],a12=a[6],a13=a[7];
      const a20=a[8],a21=a[9],a22=a[10],a23=a[11],a30=a[12],a31=a[13],a32=a[14],a33=a[15];
      const b00=a00*a11-a01*a10, b01=a00*a12-a02*a10, b02=a00*a13-a03*a10;
      const b03=a01*a12-a02*a11, b04=a01*a13-a03*a11, b05=a02*a13-a03*a12;
      const b06=a20*a31-a21*a30, b07=a20*a32-a22*a30, b08=a20*a33-a23*a30;
      const b09=a21*a32-a22*a31, b10=a21*a33-a23*a31, b11=a22*a33-a23*a32;
      let det = b00*b11 - b01*b10 + b02*b09 + b03*b08 - b04*b07 + b05*b06;
      if (!det) return null;
      det = 1 / det;
      out[0]=(a11*b11-a12*b10+a13*b09)*det; out[1]=(a02*b10-a01*b11-a03*b09)*det;
      out[2]=(a31*b05-a32*b04+a33*b03)*det; out[3]=(a22*b04-a21*b05-a23*b03)*det;
      out[4]=(a12*b08-a10*b11-a13*b07)*det; out[5]=(a00*b11-a02*b08+a03*b07)*det;
      out[6]=(a32*b02-a30*b05-a33*b01)*det; out[7]=(a20*b05-a22*b02+a23*b01)*det;
      out[8]=(a10*b10-a11*b08+a13*b06)*det; out[9]=(a01*b08-a00*b10-a03*b06)*det;
      out[10]=(a30*b04-a31*b02+a33*b00)*det; out[11]=(a21*b02-a20*b04-a23*b00)*det;
      out[12]=(a11*b07-a10*b09-a12*b06)*det; out[13]=(a00*b09-a01*b07+a02*b06)*det;
      out[14]=(a31*b01-a30*b03-a32*b00)*det; out[15]=(a20*b03-a21*b01+a22*b00)*det;
      return out;
    }
  };

  // ==========================================================================
  // PROCEDURAL HIGH-RES CANVAS TEXTURE ATLAS (512x512 MIPMAPPED + ANISOTROPIC)
  // ==========================================================================
  function makeCanvasTex(gl, size, drawFn, repeat = true) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    drawFn(ctx, size);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ext) {
      const max = gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, max));
    }
    return tex;
  }

  function createTextureLibrary(gl) {
    const noiseFill = (ctx, s, baseRgb, amp) => {
      const img = ctx.createImageData(s, s);
      const d = img.data;
      let seed = 1337;
      const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      for (let i = 0; i < d.length; i += 4) {
        const n = (rnd() - 0.5) * amp;
        d[i]   = Math.max(0, Math.min(255, baseRgb[0] + n));
        d[i+1] = Math.max(0, Math.min(255, baseRgb[1] + n));
        d[i+2] = Math.max(0, Math.min(255, baseRgb[2] + n));
        d[i+3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };

    return {
      // 0: Pure crisp white (tintable)
      white: makeCanvasTex(gl, 8, (ctx, s) => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, s, s); }),

      // 1: Hinoki / Warm Oak Wood Grain
      wood: makeCanvasTex(gl, 512, (ctx, s) => {
        ctx.fillStyle = '#d9b583';
        ctx.fillRect(0, 0, s, s);
        for (let y = 0; y < s; y += 2) {
          const v = Math.sin(y * 0.09) * 14 + Math.sin(y * 0.27) * 6;
          ctx.fillStyle = `rgba(${138 + v}, ${92 + v * 0.6}, ${46 + v * 0.4}, 0.22)`;
          ctx.fillRect(0, y, s, 2);
        }
        for (let i = 0; i < 160; i++) {
          ctx.fillStyle = i % 2 ? 'rgba(95,60,25,0.08)' : 'rgba(255,235,200,0.09)';
          const y = Math.random() * s;
          ctx.fillRect(0, y, s, 1 + Math.random() * 2);
        }
        // Subtle beveled border frame
        ctx.strokeStyle = 'rgba(90,54,22,0.28)';
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, s - 10, s - 10);
      }),

      // 2: Oak Parquet Gallery Floor
      parquet: makeCanvasTex(gl, 512, (ctx, s) => {
        ctx.fillStyle = '#b99364';
        ctx.fillRect(0, 0, s, s);
        const rows = 8, cols = 4, pw = s / cols, ph = s / rows;
        for (let r = 0; r < rows; r++) {
          const off = (r % 2) * (pw * 0.5);
          for (let c = -1; c <= cols; c++) {
            const x = c * pw + off, y = r * ph;
            const tone = ((r * 7 + c * 13) & 15) - 7;
            ctx.fillStyle = `rgb(${182 + tone * 2}, ${145 + tone * 1.6}, ${98 + tone})`;
            ctx.fillRect(x + 1, y + 1, pw - 2, ph - 2);
            ctx.fillStyle = 'rgba(105, 70, 35, 0.14)';
            for (let g = 4; g < ph - 4; g += 5) {
              ctx.fillRect(x + 3, y + g, pw - 6, 1.5);
            }
          }
        }
      }),

      // 3: Asphalt Grit + Subtle Aggregate
      asphalt: makeCanvasTex(gl, 512, (ctx, s) => {
        noiseFill(ctx, s, [58, 61, 66], 26);
        ctx.fillStyle = 'rgba(255,255,255,0.04)';
        for (let i = 0; i < 600; i++) {
          ctx.fillRect(Math.random()*s, Math.random()*s, 2, 2);
        }
      }),

      // 4: Concrete / Stone Tiles
      concrete: makeCanvasTex(gl, 512, (ctx, s) => {
        noiseFill(ctx, s, [202, 198, 190], 16);
        ctx.strokeStyle = 'rgba(90,85,78,0.28)';
        ctx.lineWidth = 4;
        const step = s / 4;
        for (let i = 0; i <= 4; i++) {
          ctx.beginPath(); ctx.moveTo(i*step, 0); ctx.lineTo(i*step, s); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i*step); ctx.lineTo(s, i*step); ctx.stroke();
        }
      }),

      // 5: Japanese Storefront Facade (Timber Lattice Doors + Warm Glowing Shop Windows + Plaster)
      shopfront: makeCanvasTex(gl, 512, (ctx, s) => {
        ctx.fillStyle = '#e5dccb';
        ctx.fillRect(0, 0, s, s);
        // Upper plaster horizontal wooden trim
        ctx.fillStyle = '#4a3525';
        ctx.fillRect(0, 0, s, 28);
        ctx.fillRect(0, s * 0.44, s, 22);
        // Upper shoji / dark windows
        for (let i = 0; i < 3; i++) {
          const wx = 34 + i * 162;
          ctx.fillStyle = '#2d241d';
          ctx.fillRect(wx, 52, 118, 146);
          ctx.fillStyle = '#ffd58c';
          ctx.fillRect(wx + 8, 60, 102, 130);
          ctx.fillStyle = '#4a3525';
          ctx.fillRect(wx + 56, 60, 6, 130);
          ctx.fillRect(wx + 8, 122, 102, 6);
        }
        // Lower wooden lattice sliding doors (Koushi) & warm lantern interior glow
        ctx.fillStyle = '#3d291a';
        ctx.fillRect(20, s * 0.50, s - 40, s * 0.48);
        const grad = ctx.createLinearGradient(0, s * 0.52, 0, s);
        grad.addColorStop(0, '#ffcb73');
        grad.addColorStop(1, '#d47c32');
        ctx.fillStyle = grad;
        ctx.fillRect(34, s * 0.53, s - 68, s * 0.42);
        // Vertical wooden slats
        ctx.fillStyle = '#3a2617';
        for (let x = 34; x < s - 34; x += 18) {
          ctx.fillRect(x, s * 0.52, 7, s * 0.44);
        }
        ctx.fillRect(34, s * 0.72, s - 68, 8);
      }),

      // 6: Glass Skyscraper Curtain Wall (Reflective Window Grid with Lit Offices)
      skyscraper: makeCanvasTex(gl, 512, (ctx, s) => {
        ctx.fillStyle = '#263445';
        ctx.fillRect(0, 0, s, s);
        const cols = 8, rows = 12, cw = s / cols, ch = s / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const lit = ((r * 17 + c * 31) % 7) < 2;
            ctx.fillStyle = lit ? '#ffdf9e' : (((r + c) % 3 === 0) ? '#557a9e' : '#3d5e7f');
            ctx.fillRect(c * cw + 4, r * ch + 4, cw - 8, ch - 8);
          }
        }
      }),

      // 7: Crimson Velvet Damask
      velvet: makeCanvasTex(gl, 256, (ctx, s) => {
        noiseFill(ctx, s, [138, 22, 30], 18);
        ctx.strokeStyle = 'rgba(210, 170, 90, 0.16)';
        ctx.lineWidth = 2;
        for (let y = 0; y < s; y += 32) {
          for (let x = 0; x < s; x += 32) {
            ctx.beginPath(); ctx.arc(x + 16, y + 16, 10, 0, Math.PI * 2); ctx.stroke();
          }
        }
      }),

      // 8: Modern Gallery Canvas Art
      painting: makeCanvasTex(gl, 512, (ctx, s) => {
        ctx.fillStyle = '#f3eee2';
        ctx.fillRect(0, 0, s, s);
        ctx.fillStyle = '#c43a31';
        ctx.beginPath(); ctx.arc(s * 0.4, s * 0.46, s * 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#20374c';
        ctx.beginPath(); ctx.arc(s * 0.65, s * 0.58, s * 0.18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c79b3e';
        ctx.fillRect(s * 0.16, s * 0.74, s * 0.68, s * 0.045);
      }, false),

      // 9: Grass & Meadow Noise
      grass: makeCanvasTex(gl, 512, (ctx, s) => {
        noiseFill(ctx, s, [86, 146, 76], 24);
        ctx.fillStyle = 'rgba(130,190,95,0.22)';
        for (let i = 0; i < 400; i++) ctx.fillRect(Math.random()*s, Math.random()*s, 4, 8);
      }),
    };
  }

  // ==========================================================================
  // PROCEDURAL MESH LIBRARY (BEVELED CHAMFER BOXES, SCULPTED LATHE, TRUSS)
  // ==========================================================================
  function uploadMesh(gl, pos, norm, uv, idx) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    [[0, pos, 3], [1, norm, 3], [2, uv, 2]].forEach(([loc, arr, sz]) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, sz, gl.FLOAT, false, 0, 0);
    });
    const ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, count: idx.length };
  }

  function createBoxMesh(gl) {
    const h = 0.5;
    const faces = [
      { n:[0,0,1],  v:[[-h,-h,h],[h,-h,h],[h,h,h],[-h,h,h]] },
      { n:[0,0,-1], v:[[h,-h,-h],[-h,-h,-h],[-h,h,-h],[h,h,-h]] },
      { n:[0,1,0],  v:[[-h,h,h],[h,h,h],[h,h,-h],[-h,h,-h]] },
      { n:[0,-1,0], v:[[-h,-h,-h],[h,-h,-h],[h,-h,h],[-h,-h,h]] },
      { n:[1,0,0],  v:[[h,-h,h],[h,-h,-h],[h,h,-h],[h,h,h]] },
      { n:[-1,0,0], v:[[-h,-h,-h],[-h,-h,h],[-h,h,h],[-h,h,-h]] },
    ];
    const p=[], n=[], u=[], i=[];
    faces.forEach((f, fi) => {
      f.v.forEach((pt, pi) => { p.push(...pt); n.push(...f.n); u.push(pi===1||pi===2?1:0, pi>=2?0:1); });
      const o = fi*4; i.push(o,o+1,o+2, o,o+2,o+3);
    });
    return uploadMesh(gl, p, n, u, i);
  }

  // Beveled / Chamfered Box (catches realistic edge highlights!)
  function createChamferBoxMesh(gl, b = 0.06) {
    // Build via subdivided sphere-like cube projection or extruded octant? Simple: 6 inset faces + 12 bevel strips + 8 corners!
    // Even cleaner: 24-triangle smooth-beveled rounded box via normalized cube-grid (5x5 per face)
    const p=[], n=[], u=[], idx=[];
    const seg = 5;
    const dirs = [
      { u:[1,0,0], v:[0,1,0], w:[0,0,1] },
      { u:[-1,0,0], v:[0,1,0], w:[0,0,-1] },
      { u:[1,0,0], v:[0,0,-1], w:[0,1,0] },
      { u:[1,0,0], v:[0,0,1], w:[0,-1,0] },
      { u:[0,0,-1], v:[0,1,0], w:[1,0,0] },
      { u:[0,0,1], v:[0,1,0], w:[-1,0,0] },
    ];
    let vBase = 0;
    const inner = 0.5 - b;
    dirs.forEach(d => {
      for (let iy = 0; iy <= seg; iy++) {
        const ty = iy / seg * 2 - 1;
        for (let ix = 0; ix <= seg; ix++) {
          const tx = ix / seg * 2 - 1;
          const px = d.u[0]*tx*0.5 + d.v[0]*ty*0.5 + d.w[0]*0.5;
          const py = d.u[1]*tx*0.5 + d.v[1]*ty*0.5 + d.w[1]*0.5;
          const pz = d.u[2]*tx*0.5 + d.v[2]*ty*0.5 + d.w[2]*0.5;
          // Clamp to inner core to get rounded corner normal
          const cx = Math.max(-inner, Math.min(inner, px));
          const cy = Math.max(-inner, Math.min(inner, py));
          const cz = Math.max(-inner, Math.min(inner, pz));
          let nx = px - cx, ny = py - cy, nz = pz - cz;
          const nl = Math.hypot(nx, ny, nz);
          if (nl > 1e-5) { nx /= nl; ny /= nl; nz /= nl; }
          else { nx = d.w[0]; ny = d.w[1]; nz = d.w[2]; }
          p.push(cx + nx * b, cy + ny * b, cz + nz * b);
          n.push(nx, ny, nz);
          u.push(ix / seg, 1 - iy / seg);
        }
      }
      for (let iy = 0; iy < seg; iy++) {
        for (let ix = 0; ix < seg; ix++) {
          const a = vBase + iy * (seg + 1) + ix;
          const c = a + seg + 1;
          idx.push(a, a + 1, c, c, a + 1, c + 1);
        }
      }
      vBase += (seg + 1) * (seg + 1);
    });
    return uploadMesh(gl, p, n, u, idx);
  }

  function createSphereMesh(gl, segs = 24, rings = 16) {
    const p=[], n=[], u=[], i=[];
    for (let y = 0; y <= rings; y++) {
      const phi = (y / rings) * Math.PI;
      for (let x = 0; x <= segs; x++) {
        const th = (x / segs) * Math.PI * 2;
        const nx = Math.sin(phi) * Math.cos(th), ny = Math.cos(phi), nz = Math.sin(phi) * Math.sin(th);
        p.push(nx, ny, nz); n.push(nx, ny, nz); u.push(x / segs, y / rings);
      }
    }
    for (let y = 0; y < rings; y++) for (let x = 0; x < segs; x++) {
      const a = y * (segs + 1) + x, b = a + segs + 1;
      i.push(a, a + 1, b, b, a + 1, b + 1);
    }
    return uploadMesh(gl, p, n, u, i);
  }

  function createLatheMesh(gl, pts, segs = 26) {
    const p=[], n=[], u=[], i=[];
    for (let k = 0; k < pts.length; k++) {
      const [r, y] = pts[k];
      const pv = pts[Math.max(0, k - 1)], nx = pts[Math.min(pts.length - 1, k + 1)];
      let nr = nx[1] - pv[1], ny = -(nx[0] - pv[0]);
      const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l;
      for (let s = 0; s <= segs; s++) {
        const a = (s / segs) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        p.push(r * ca, y, r * sa); n.push(nr * ca, ny, nr * sa); u.push(s / segs, k / (pts.length - 1));
      }
    }
    for (let k = 0; k < pts.length - 1; k++) for (let s = 0; s < segs; s++) {
      const a = k * (segs + 1) + s, b = a + segs + 1;
      i.push(a, b, a + 1, a + 1, b, b + 1);
    }
    return uploadMesh(gl, p, n, u, i);
  }

  function createTorusMesh(gl, R = 1, r = 0.1, segs = 32, ts = 12) {
    const p=[], n=[], u=[], i=[];
    for (let j = 0; j <= segs; j++) {
      const a = (j / segs) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      for (let k = 0; k <= ts; k++) {
        const b = (k / ts) * Math.PI * 2, cb = Math.cos(b), sb = Math.sin(b), rr = R + r * cb;
        p.push(rr * ca, r * sb, rr * sa); n.push(cb * ca, sb, cb * sa); u.push(j / segs, k / ts);
      }
    }
    for (let j = 0; j < segs; j++) for (let k = 0; k < ts; k++) {
      const a = j * (ts + 1) + k, b = a + ts + 1;
      i.push(a, b, a + 1, a + 1, b, b + 1);
    }
    return uploadMesh(gl, p, n, u, i);
  }

  function createConeMesh(gl, segs = 20) {
    return createLatheMesh(gl, [[0.001, -0.5], [0.5, -0.5], [0.001, 0.5]], segs);
  }

  // Sculpted Sports Car Body Profile (extruded side profile with wheel-well cutouts & wedge hood!)
  function createCarBodyMesh(gl) {
    // 2D side silhouette (z, y) extruded across x = [-0.95..+0.95]
    const prof = [
      [-2.05, -0.15], [ 2.08, -0.15], // flat underbody
      [ 2.15,  0.08], [ 1.98,  0.26], // front splitter & bumper
      [ 1.05,  0.38], [ 0.42,  0.76], // sloped wedge hood & windshield
      [-0.55,  0.76], [-1.52,  0.42], // roofline & fastback rear glass
      [-2.02,  0.38], [-2.10,  0.12], // rear deck & diffuser
    ];
    return extrudeProfileX(gl, prof, 0.94);
  }

  function extrudeProfileX(gl, prof, halfW) {
    const p=[], n=[], u=[], idx=[];
    const N = prof.length;
    // Left and right caps
    [-1, 1].forEach(side => {
      const base = p.length / 3;
      const cx = prof.reduce((s, v) => s + v[0], 0) / N;
      const cy = prof.reduce((s, v) => s + v[1], 0) / N;
      p.push(side * halfW, cy, cx); n.push(side, 0, 0); u.push(0.5, 0.5);
      for (let k = 0; k < N; k++) {
        p.push(side * halfW, prof[k][1], prof[k][0]);
        n.push(side, 0, 0);
        u.push(0.5 + prof[k][0] * 0.2, 0.5 + prof[k][1] * 0.5);
      }
      for (let k = 0; k < N; k++) {
        const a = base + 1 + k, b = base + 1 + ((k + 1) % N);
        if (side > 0) idx.push(base, a, b); else idx.push(base, b, a);
      }
    });
    // Side rim quads
    for (let k = 0; k < N; k++) {
      const [z0, y0] = prof[k], [z1, y1] = prof[(k + 1) % N];
      let ny = -(z1 - z0), nz = (y1 - y0);
      const l = Math.hypot(ny, nz) || 1; ny /= l; nz /= l;
      const base = p.length / 3;
      p.push(-halfW, y0, z0,  halfW, y0, z0,  halfW, y1, z1, -halfW, y1, z1);
      for (let m = 0; m < 4; m++) n.push(0, ny, nz);
      u.push(0, 0, 1, 0, 1, 1, 0, 1);
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    return uploadMesh(gl, p, n, u, idx);
  }

  // Pitched Japanese Kawara Roof Mesh (triangle prism)
  function createRoofPrismMesh(gl) {
    return extrudeProfileX(gl, [[-0.55, -0.5], [0.55, -0.5], [0.0, 0.5]], 0.5);
  }

  // ==========================================================================
  // STUDIO3D RENDERER CLASS (PBR + SKY DOME + SHADOWS + BLOOM HALOS)
  // ==========================================================================
  class Studio3D {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
      if (!gl) throw new Error('WebGL2 unavailable');
      this.gl = gl;
      this.opts = Object.assign({
        skyTop: [0.22, 0.46, 0.78],
        skyHorizon: [0.76, 0.87, 0.96],
        groundColor: [0.35, 0.33, 0.30],
        sunDir: [0.45, 0.68, 0.45],
        sunColor: [1.0, 0.94, 0.84],
        fogColor: [0.76, 0.87, 0.96],
        fogStart: 36.0,
        fogEnd: 110.0,
        sunSize: 0.996,
        shadowExtent: 18.0,
        interior: false,
      }, opts);

      this.tex = createTextureLibrary(gl);
      this.meshes = {
        box: createBoxMesh(gl),
        chamfer: createChamferBoxMesh(gl, 0.06),
        sphere: createSphereMesh(gl, 24, 16),
        cylinder: createLatheMesh(gl, [[0.001, -0.5], [1, -0.5], [1, 0.5], [0.001, 0.5]], 24),
        torus: createTorusMesh(gl, 1, 0.11, 32, 12),
        cone: createConeMesh(gl, 20),
        carBody: createCarBodyMesh(gl),
        roof: createRoofPrismMesh(gl),
        wheel: createLatheMesh(gl, [[0.001,-0.48],[0.88,-0.48],[1.0,-0.34],[1.0,0.34],[0.88,0.48],[0.001,0.48]], 24),
      };

      this._initShaders();
      this._initShadowMap();
      this.drawOp = [];
      this.drawTr = [];
      this.modelMat = M4.create();
      this.vpMat = M4.create();
      this.projMat = M4.create();
      this.viewMat = M4.create();
      this.lightVP = M4.create();
      this.invVP = M4.create();
      this.resize();
    }

    _compile(t, s) {
      const gl = this.gl;
      const sh = gl.createShader(t);
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    }

    _link(vs, fs) {
      const gl = this.gl;
      const p = gl.createProgram();
      gl.attachShader(p, this._compile(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, this._compile(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      return p;
    }

    _initShaders() {
      const gl = this.gl;
      this.shadowProg = this._link(
        `#version 300 es
        layout(location=0) in vec3 aPos;
        uniform mat4 uLightVP, uModel;
        void main() { gl_Position = uLightVP * uModel * vec4(aPos, 1.0); }`,
        `#version 300 es
        precision highp float; void main() {}`
      );

      // Fullscreen Procedural Atmospheric Sky Dome (with Sun Disc, Halo & Soft Clouds)
      this.skyProg = this._link(
        `#version 300 es
        out vec2 vNDC;
        void main() {
          vec2 pos[3] = vec2[](vec2(-1,-1), vec2(3,-1), vec2(-1,3));
          vNDC = pos[gl_VertexID];
          gl_Position = vec4(vNDC, 0.9999, 1.0);
        }`,
        `#version 300 es
        precision highp float;
        in vec2 vNDC;
        uniform mat4 uInvVP;
        uniform vec3 uCamPos, uSkyTop, uSkyHorizon, uGroundCol, uSunDir, uSunCol;
        uniform float uTime, uSunSize, uInterior;
        out vec4 fragColor;

        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
        }
        float fbm(vec2 p) {
          return 0.5*noise(p) + 0.25*noise(p*2.03) + 0.125*noise(p*4.01);
        }

        void main() {
          vec4 farP = uInvVP * vec4(vNDC, 1.0, 1.0);
          vec3 dir = normalize(farP.xyz / farP.w - uCamPos);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uSkyHorizon, uSkyTop, pow(h, 0.55));
          if (dir.y < 0.0) col = mix(uSkyHorizon, uGroundCol, clamp(-dir.y * 4.0, 0.0, 1.0));

          if (uInterior < 0.5) {
            // Soft painted sky clouds
            if (dir.y > 0.04) {
              vec2 uv = dir.xz / (dir.y + 0.18) * 1.4 + vec2(uTime * 0.015, uTime * 0.008);
              float cl = smoothstep(0.46, 0.78, fbm(uv));
              vec3 cloudCol = mix(uSkyHorizon * 1.08, vec3(1.0, 0.96, 0.90), 0.7);
              col = mix(col, cloudCol, cl * 0.48 * smoothstep(0.04, 0.28, dir.y));
            }
            // Sun disc & atmospheric Mie halo
            float sDot = max(dot(dir, normalize(uSunDir)), 0.0);
            col += uSunCol * pow(sDot, 10.0) * 0.35;
            col += uSunCol * pow(sDot, 96.0) * 0.9;
            col += uSunCol * smoothstep(uSunSize, uSunSize + 0.0025, sDot) * 2.4;
          }

          // ACES Filmic Tone Mapping
          col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
          fragColor = vec4(col, 1.0);
        }`
      );

      // PBR Main Shader with Albedo Texture, Tiling, IBL Environment Reflection, Fresnel & PCF Soft Shadows
      this.mainProg = this._link(
        `#version 300 es
        layout(location=0) in vec3 aPos;
        layout(location=1) in vec3 aNorm;
        layout(location=2) in vec2 aUV;
        uniform mat4 uVP, uLightVP, uModel;
        out vec3 vWP, vN;
        out vec2 vUV;
        out vec4 vLP;
        void main() {
          vec4 wp = uModel * vec4(aPos, 1.0);
          vWP = wp.xyz;
          vN = normalize(mat3(uModel) * aNorm);
          vUV = aUV;
          vLP = uLightVP * wp;
          gl_Position = uVP * wp;
        }`,
        `#version 300 es
        precision highp float;
        in vec3 vWP, vN;
        in vec2 vUV;
        in vec4 vLP;
        uniform sampler2D uShadowMap, uTex;
        uniform vec3 uCamPos, uSunDir, uSunCol, uSkyTop, uSkyHorizon, uGroundCol, uFogCol;
        uniform vec4 uColor;
        uniform vec4 uMat; // x: roughness, y: metallic/reflect, z: emissive, w: specialPat
        uniform vec2 uUVScale;
        uniform float uTime, uFogStart, uFogEnd;
        out vec4 fragColor;

        float calcShadow(vec4 lp, vec3 N, vec3 L) {
          vec3 p = lp.xyz / lp.w * 0.5 + 0.5;
          if (p.z > 1.0 || p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) return 0.0;
          float bias = max(0.0020 * (1.0 - dot(N, L)), 0.0006);
          float sh = 0.0;
          vec2 t = 1.0 / vec2(1536.0);
          for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
            sh += (p.z - bias > texture(uShadowMap, p.xy + vec2(x, y) * t * 1.4).r) ? 1.0 : 0.0;
          }
          return sh / 9.0;
        }

        vec3 envColor(vec3 dir, float rough) {
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 sky = mix(uSkyHorizon, uSkyTop, pow(h, 0.6));
          if (dir.y < 0.0) sky = mix(uSkyHorizon, uGroundCol, clamp(-dir.y * 2.5, 0.0, 1.0));
          float s = max(dot(dir, normalize(uSunDir)), 0.0);
          sky += uSunCol * pow(s, mix(48.0, 4.0, rough)) * mix(1.1, 0.2, rough);
          return sky;
        }

        void main() {
          vec3 N = normalize(vN);
          vec3 V = normalize(uCamPos - vWP);
          vec3 L = normalize(uSunDir);
          vec3 H = normalize(L + V);

          vec3 texCol = texture(uTex, vUV * uUVScale).rgb;
          vec3 base = uColor.rgb * texCol;
          float alpha = uColor.a;
          float rough = clamp(uMat.x, 0.04, 0.98);
          float metal = clamp(uMat.y, 0.0, 1.0);
          float emis = uMat.z;
          int pat = int(uMat.w + 0.5);

          // Special live procedural world details
          if (pat == 1) {
            // Urban street asphalt + sidewalk curb + crosswalk
            float inRoad = step(abs(vWP.x), 5.2);
            float center = step(abs(vWP.x), 0.13) * step(0.42, fract(vWP.z * 0.22));
            float xwalk = step(abs(vWP.z), 2.1) * step(abs(vWP.x), 4.5) * step(0.48, fract(vWP.x * 0.85));
            vec3 roadCol = base * 0.88;
            roadCol = mix(roadCol, vec3(0.92, 0.88, 0.78), max(center * 0.85, xwalk * 0.88));
            float curb = step(4.95, abs(vWP.x)) * step(abs(vWP.x), 5.35);
            vec2 tile = fract(vWP.xz * 0.75);
            float seam = smoothstep(0.02, 0.045, tile.x) * smoothstep(0.02, 0.045, tile.y);
            vec3 walkCol = vec3(0.68, 0.63, 0.57) * (0.86 + 0.14 * seam);
            base = mix(walkCol, roadCol, inRoad);
            base = mix(base, vec3(0.55, 0.52, 0.48), curb * 0.6);
          } else if (pat == 2) {
            // Animated Ocean Water with Fresnel sky reflection & sun glitter!
            float w1 = sin(vWP.x * 0.35 + uTime * 1.9) * cos(vWP.z * 0.32 - uTime * 1.4);
            float w2 = sin(vWP.x * 0.85 - uTime * 2.4 + vWP.z * 0.6) * 0.5;
            N = normalize(vec3((w1 + w2) * 0.09, 1.0, (w1 - w2) * 0.09));
            base += vec3(0.04, 0.08, 0.10) * (w1 + w2);
          } else if (pat == 3) {
            // Coastal Island Highway Loop + Plaza + Lush Park
            float ax = abs(vWP.x), az = abs(vWP.z), maxD = max(ax, az);
            bool onRoad = (maxD > 36.0 && maxD < 52.0) || ((ax < 7.5 || az < 7.5) && maxD < 52.0) || (ax < 18.0 && az < 18.0);
            if (onRoad) {
              vec3 road = vec3(0.21, 0.23, 0.26) * (0.8 + 0.4 * texCol.r);
              float lane = step(abs(maxD - 44.0), 0.25) * step(0.45, fract((vWP.x + vWP.z) * 0.14));
              float curb = step(abs(maxD - 52.0), 0.75) * step(0.5, fract((vWP.x + vWP.z) * 0.35));
              road = mix(road, vec3(0.96, 0.94, 0.88), lane * 0.9);
              road = mix(road, vec3(0.88, 0.22, 0.18), curb * 0.85);
              base = road;
              rough = 0.72;
            } else {
              float g = 0.9 + 0.1 * sin(vWP.x * 0.3) * cos(vWP.z * 0.3);
              base = vec3(0.30, 0.55, 0.28) * g * (0.75 + 0.5 * texCol.g);
              rough = 0.9;
            }
          } else if (pat == 4) {
            // Sparkling Golden Champagne fizz
            float fizz = sin(vWP.x * 42.0 + uTime * 7.0) * sin(vWP.z * 42.0 - uTime * 5.5);
            base += vec3(0.16, 0.12, 0.04) * max(0.0, fizz);
          }

          float ndl = max(dot(N, L), 0.0);
          float sh = calcShadow(vLP, N, L);
          float lit = 1.0 - sh * 0.56;

          // Hemisphere IBL diffuse + Skybox Specular Reflection
          vec3 skyDiff = mix(uGroundCol, uSkyHorizon, N.y * 0.5 + 0.5) * 0.52;
          vec3 R = reflect(-V, N);
          vec3 refl = envColor(R, rough);

          float F0 = mix(0.04, 0.88, metal);
          float fresnel = F0 + (1.0 - F0) * pow(1.0 - max(dot(N, V), 0.0), 4.0);
          float specPow = mix(180.0, 12.0, rough);
          float sunSpec = pow(max(dot(N, H), 0.0), specPow) * mix(1.45, 0.08, rough) * lit;

          vec3 diffCol = base * (1.0 - metal * 0.65) * (skyDiff + uSunCol * ndl * 0.95 * lit);
          vec3 specCol = mix(refl, refl * base, metal) * fresnel * mix(1.15, 0.15, rough) + uSunCol * sunSpec;
          vec3 col = diffCol + specCol + base * emis;

          // Crystal glassware edge alpha boost
          if (alpha < 0.99) {
            alpha = clamp(alpha + fresnel * 0.65 + sunSpec * 0.55, 0.12, 0.94);
          }

          // Distance atmospheric perspective
          float dist = length(uCamPos - vWP);
          float fog = clamp((dist - uFogStart) / max(1.0, uFogEnd - uFogStart), 0.0, 0.78);
          col = mix(col, uFogCol, fog);

          // ACES Filmic Tone Mapping
          col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
          fragColor = vec4(col, alpha);
        }`
      );

      this.sLoc = {
        uLightVP: gl.getUniformLocation(this.shadowProg, 'uLightVP'),
        uModel: gl.getUniformLocation(this.shadowProg, 'uModel'),
      };
      this.skyLoc = {
        uInvVP: gl.getUniformLocation(this.skyProg, 'uInvVP'),
        uCamPos: gl.getUniformLocation(this.skyProg, 'uCamPos'),
        uSkyTop: gl.getUniformLocation(this.skyProg, 'uSkyTop'),
        uSkyHorizon: gl.getUniformLocation(this.skyProg, 'uSkyHorizon'),
        uGroundCol: gl.getUniformLocation(this.skyProg, 'uGroundCol'),
        uSunDir: gl.getUniformLocation(this.skyProg, 'uSunDir'),
        uSunCol: gl.getUniformLocation(this.skyProg, 'uSunCol'),
        uTime: gl.getUniformLocation(this.skyProg, 'uTime'),
        uSunSize: gl.getUniformLocation(this.skyProg, 'uSunSize'),
        uInterior: gl.getUniformLocation(this.skyProg, 'uInterior'),
      };
      this.mLoc = {
        uVP: gl.getUniformLocation(this.mainProg, 'uVP'),
        uLightVP: gl.getUniformLocation(this.mainProg, 'uLightVP'),
        uModel: gl.getUniformLocation(this.mainProg, 'uModel'),
        uShadowMap: gl.getUniformLocation(this.mainProg, 'uShadowMap'),
        uTex: gl.getUniformLocation(this.mainProg, 'uTex'),
        uCamPos: gl.getUniformLocation(this.mainProg, 'uCamPos'),
        uSunDir: gl.getUniformLocation(this.mainProg, 'uSunDir'),
        uSunCol: gl.getUniformLocation(this.mainProg, 'uSunCol'),
        uSkyTop: gl.getUniformLocation(this.mainProg, 'uSkyTop'),
        uSkyHorizon: gl.getUniformLocation(this.mainProg, 'uSkyHorizon'),
        uGroundCol: gl.getUniformLocation(this.mainProg, 'uGroundCol'),
        uFogCol: gl.getUniformLocation(this.mainProg, 'uFogCol'),
        uColor: gl.getUniformLocation(this.mainProg, 'uColor'),
        uMat: gl.getUniformLocation(this.mainProg, 'uMat'),
        uUVScale: gl.getUniformLocation(this.mainProg, 'uUVScale'),
        uTime: gl.getUniformLocation(this.mainProg, 'uTime'),
        uFogStart: gl.getUniformLocation(this.mainProg, 'uFogStart'),
        uFogEnd: gl.getUniformLocation(this.mainProg, 'uFogEnd'),
      };
    }

    _initShadowMap() {
      const gl = this.gl;
      this.shadowSize = 1536;
      this.shadowTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, this.shadowSize, this.shadowSize, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.shadowFBO = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFBO);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowTex, 0);
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.floor(this.canvas.clientWidth * dpr) || Math.floor(window.innerWidth * dpr);
      const h = Math.floor(this.canvas.clientHeight * dpr) || Math.floor(window.innerHeight * dpr);
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
    }

    beginFrame() {
      this.drawOp.length = 0;
      this.drawTr.length = 0;
    }

    draw(mesh, tx, ty, tz, rx, ry, rz, sx, sy, sz, color, mat, opts = {}) {
      const it = {
        mesh, tx, ty, tz, rx, ry, rz, sx, sy, sz,
        color, mat,
        tex: opts.tex || this.tex.white,
        uvScale: opts.uvScale || [1, 1],
        cast: opts.cast !== false,
        isQuat: false,
      };
      (color[3] < 0.99 ? this.drawTr : this.drawOp).push(it);
    }

    drawQuat(mesh, tx, ty, tz, qx, qy, qz, qw, sx, sy, sz, color, mat, opts = {}) {
      const it = {
        mesh, tx, ty, tz, qx, qy, qz, qw, sx, sy, sz,
        color, mat,
        tex: opts.tex || this.tex.white,
        uvScale: opts.uvScale || [1, 1],
        cast: opts.cast !== false,
        isQuat: true,
      };
      (color[3] < 0.99 ? this.drawTr : this.drawOp).push(it);
    }

    _compose(it) {
      if (it.isQuat) M4.composeQuat(this.modelMat, it.tx, it.ty, it.tz, it.qx, it.qy, it.qz, it.qw, it.sx, it.sy, it.sz);
      else M4.compose(this.modelMat, it.tx, it.ty, it.tz, it.rx, it.ry, it.rz, it.sx, it.sy, it.sz);
    }

    render(camPos, camTarget, fov, near, far, time, shadowFocus = [0, 0, 0]) {
      const gl = this.gl;
      this.resize();
      const aspect = this.canvas.width / Math.max(1, this.canvas.height);
      M4.perspective(this.projMat, fov, aspect, near, far);
      M4.lookAt(this.viewMat, camPos, camTarget, [0, 1, 0]);
      M4.multiply(this.vpMat, this.projMat, this.viewMat);
      M4.invert(this.invVP, this.vpMat);

      const sd = this.opts.sunDir;
      const sl = Math.hypot(sd[0], sd[1], sd[2]) || 1;
      const sunN = [sd[0]/sl, sd[1]/sl, sd[2]/sl];
      const ext = this.opts.shadowExtent;
      const lPos = [shadowFocus[0] + sunN[0]*35, shadowFocus[1] + sunN[1]*35, shadowFocus[2] + sunN[2]*35];
      M4.multiply(
        this.lightVP,
        M4.ortho(M4.create(), -ext, ext, -ext, ext, 2, 95),
        M4.lookAt(M4.create(), lPos, shadowFocus, [0, 1, 0])
      );

      // PASS 1: 1536x1536 PCF Shadow Depth Map
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFBO);
      gl.viewport(0, 0, this.shadowSize, this.shadowSize);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.useProgram(this.shadowProg);
      gl.uniformMatrix4fv(this.sLoc.uLightVP, false, this.lightVP);

      const casters = this.drawOp.concat(this.drawTr);
      for (const it of casters) {
        if (!it.cast) continue;
        this._compose(it);
        gl.uniformMatrix4fv(this.sLoc.uModel, false, this.modelMat);
        gl.bindVertexArray(it.mesh.vao);
        gl.drawElements(gl.TRIANGLES, it.mesh.count, gl.UNSIGNED_SHORT, 0);
      }

      // PASS 2: Main Viewport — Sky Dome + PBR Opaque + Sorted Translucent
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // 2a. Procedural Atmospheric Sky Dome
      gl.depthMask(false);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(this.skyProg);
      gl.uniformMatrix4fv(this.skyLoc.uInvVP, false, this.invVP);
      gl.uniform3fv(this.skyLoc.uCamPos, camPos);
      gl.uniform3fv(this.skyLoc.uSkyTop, this.opts.skyTop);
      gl.uniform3fv(this.skyLoc.uSkyHorizon, this.opts.skyHorizon);
      gl.uniform3fv(this.skyLoc.uGroundCol, this.opts.groundColor);
      gl.uniform3fv(this.skyLoc.uSunDir, sunN);
      gl.uniform3fv(this.skyLoc.uSunCol, this.opts.sunColor);
      gl.uniform1f(this.skyLoc.uTime, time);
      gl.uniform1f(this.skyLoc.uSunSize, this.opts.sunSize);
      gl.uniform1f(this.skyLoc.uInterior, this.opts.interior ? 1.0 : 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // 2b. PBR Opaque Meshes
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.useProgram(this.mainProg);
      gl.uniformMatrix4fv(this.mLoc.uVP, false, this.vpMat);
      gl.uniformMatrix4fv(this.mLoc.uLightVP, false, this.lightVP);
      gl.uniform3fv(this.mLoc.uCamPos, camPos);
      gl.uniform3fv(this.mLoc.uSunDir, sunN);
      gl.uniform3fv(this.mLoc.uSunCol, this.opts.sunColor);
      gl.uniform3fv(this.mLoc.uSkyTop, this.opts.skyTop);
      gl.uniform3fv(this.mLoc.uSkyHorizon, this.opts.skyHorizon);
      gl.uniform3fv(this.mLoc.uGroundCol, this.opts.groundColor);
      gl.uniform3fv(this.mLoc.uFogCol, this.opts.fogColor);
      gl.uniform1f(this.mLoc.uTime, time);
      gl.uniform1f(this.mLoc.uFogStart, this.opts.fogStart);
      gl.uniform1f(this.mLoc.uFogEnd, this.opts.fogEnd);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
      gl.uniform1i(this.mLoc.uShadowMap, 0);

      for (const it of this.drawOp) {
        this._compose(it);
        gl.uniformMatrix4fv(this.mLoc.uModel, false, this.modelMat);
        gl.uniform4fv(this.mLoc.uColor, it.color);
        gl.uniform4fv(this.mLoc.uMat, it.mat);
        gl.uniform2fv(this.mLoc.uUVScale, it.uvScale);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, it.tex);
        gl.uniform1i(this.mLoc.uTex, 1);
        gl.bindVertexArray(it.mesh.vao);
        gl.drawElements(gl.TRIANGLES, it.mesh.count, gl.UNSIGNED_SHORT, 0);
      }

      // 2c. Translucent Objects (Glass, Flames, Smoke, Shockwaves)
      this.drawTr.sort((a, b) => {
        const da = (a.tx-camPos[0])**2 + (a.ty-camPos[1])**2 + (a.tz-camPos[2])**2;
        const db = (b.tx-camPos[0])**2 + (b.ty-camPos[1])**2 + (b.tz-camPos[2])**2;
        return db - da;
      });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      for (const it of this.drawTr) {
        this._compose(it);
        gl.uniformMatrix4fv(this.mLoc.uModel, false, this.modelMat);
        gl.uniform4fv(this.mLoc.uColor, it.color);
        gl.uniform4fv(this.mLoc.uMat, it.mat);
        gl.uniform2fv(this.mLoc.uUVScale, it.uvScale);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, it.tex);
        gl.uniform1i(this.mLoc.uTex, 1);
        gl.bindVertexArray(it.mesh.vao);
        gl.drawElements(gl.TRIANGLES, it.mesh.count, gl.UNSIGNED_SHORT, 0);
      }
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
  }

  // =========================================================================
  // UNIFIED ANALOG SLIDE STICK (VIRTUAL JOYSTICK) FOR FREE-ROAM / VEHICLE GAMES
  // =========================================================================
  let stickCssInjected = false;
  function injectStickCss() {
    if (stickCssInjected) return;
    stickCssInjected = true;
    const st = document.createElement('style');
    st.textContent = `
      .s3d-stick {
        position: relative;
        width: 118px;
        height: 118px;
        border-radius: 50%;
        background: radial-gradient(circle at 50% 45%, rgba(255,255,255,0.10), rgba(14,18,26,0.72));
        border: 1.5px solid rgba(255,255,255,0.24);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        box-shadow: 0 10px 30px rgba(0,0,0,0.42), inset 0 0 18px rgba(255,255,255,0.06);
        pointer-events: auto;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        cursor: grab;
      }
      .s3d-stick.active {
        cursor: grabbing;
        border-color: var(--stick-accent, #5cd4ff);
        box-shadow: 0 10px 32px rgba(0,0,0,0.5), 0 0 18px rgba(92,212,255,0.25), inset 0 0 18px rgba(255,255,255,0.08);
      }
      .s3d-stick-ring {
        position: absolute;
        inset: 14px;
        border-radius: 50%;
        border: 1px dashed rgba(255,255,255,0.18);
        pointer-events: none;
      }
      .s3d-stick-arrows {
        position: absolute;
        inset: 0;
        pointer-events: none;
        font-size: 9px;
        font-weight: 800;
        color: rgba(255,255,255,0.42);
      }
      .s3d-stick-arrows span {
        position: absolute;
        line-height: 1;
      }
      .s3d-stick-arrows .up { top: 6px; left: 50%; transform: translateX(-50%); }
      .s3d-stick-arrows .dn { bottom: 6px; left: 50%; transform: translateX(-50%); }
      .s3d-stick-arrows .lf { left: 7px; top: 50%; transform: translateY(-50%); }
      .s3d-stick-arrows .rt { right: 7px; top: 50%; transform: translateY(-50%); }
      .s3d-stick-knob {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 46px;
        height: 46px;
        margin-left: -23px;
        margin-top: -23px;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #ffffff, #cfd8e3 68%, #9aa6b5 100%);
        border: 2px solid rgba(255,255,255,0.85);
        box-shadow: 0 6px 16px rgba(0,0,0,0.45);
        pointer-events: none;
        transition: transform 0.08s ease-out, box-shadow 0.1s ease;
      }
      .s3d-stick.active .s3d-stick-knob {
        transition: none;
        background: radial-gradient(circle at 35% 30%, #ffffff, var(--stick-accent, #5cd4ff) 85%);
        box-shadow: 0 4px 18px rgba(92,212,255,0.55);
      }
      .s3d-stick-label {
        position: absolute;
        left: 50%;
        bottom: -18px;
        transform: translateX(-50%);
        font-family: "SF Mono", monospace;
        font-size: 9px;
        letter-spacing: 0.1em;
        color: rgba(255,255,255,0.65);
        white-space: nowrap;
        pointer-events: none;
      }
      @media (max-width: 780px) {
        .s3d-stick { width: 102px; height: 102px; }
        .s3d-stick-knob { width: 40px; height: 40px; margin-left: -20px; margin-top: -20px; }
      }
    `;
    document.head.appendChild(st);
  }

  function createSlideStick(el, opts = {}) {
    injectStickCss();
    if (!el) return { x: 0, y: 0, active: false, setVisual() {} };
    el.classList.add('s3d-stick');
    if (opts.accent) el.style.setProperty('--stick-accent', opts.accent);
    el.innerHTML = `
      <div class="s3d-stick-ring"></div>
      <div class="s3d-stick-arrows">
        <span class="up">▲</span><span class="dn">▼</span>
        <span class="lf">◀</span><span class="rt">▶</span>
      </div>
      <div class="s3d-stick-knob"></div>
      <div class="s3d-stick-label">${opts.label || 'SLIDE STICK'}</div>
    `;
    const knob = el.querySelector('.s3d-stick-knob');
    const state = { x: 0, y: 0, active: false, pointerId: null };
    const deadzone = opts.deadzone ?? 0.08;

    function maxRadius() {
      return Math.max(24, el.clientWidth * 0.34);
    }

    function applyOffset(dx, dy) {
      const r = maxRadius();
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(r, dist);
      const nx = dist > 0.001 ? (dx / dist) * (clamped / r) : 0;
      const ny = dist > 0.001 ? (dy / dist) * (clamped / r) : 0;
      const mag = Math.hypot(nx, ny);
      if (mag < deadzone) {
        state.x = 0; state.y = 0;
      } else {
        const s = (mag - deadzone) / (1 - deadzone);
        state.x = (nx / mag) * s;
        state.y = (ny / mag) * s;
      }
      const px = dist > 0.001 ? (dx / dist) * clamped : 0;
      const py = dist > 0.001 ? (dy / dist) * clamped : 0;
      knob.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
    }

    function updateFromPointer(e) {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      applyOffset(e.clientX - cx, e.clientY - cy);
    }

    el.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      state.active = true;
      state.pointerId = e.pointerId;
      el.classList.add('active');
      if (el.setPointerCapture) {
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (opts.onStart) opts.onStart();
      updateFromPointer(e);
    });

    el.addEventListener('pointermove', e => {
      if (!state.active || (state.pointerId !== null && e.pointerId !== state.pointerId)) return;
      e.preventDefault();
      e.stopPropagation();
      updateFromPointer(e);
    });

    function endStick(e) {
      if (!state.active) return;
      if (e && state.pointerId !== null && e.pointerId !== undefined && e.pointerId !== state.pointerId) return;
      state.active = false;
      state.pointerId = null;
      state.x = 0;
      state.y = 0;
      el.classList.remove('active');
      knob.style.transform = 'translate3d(0px, 0px, 0)';
    }

    el.addEventListener('pointerup', endStick);
    el.addEventListener('pointercancel', endStick);
    window.addEventListener('blur', () => endStick(null));

    state.setVisual = (kx, ky) => {
      if (state.active) return;
      const r = maxRadius();
      const m = Math.hypot(kx, ky);
      const sx = m > 1 ? kx / m : kx;
      const sy = m > 1 ? ky / m : ky;
      knob.style.transform = `translate3d(${(sx * r).toFixed(1)}px, ${(sy * r).toFixed(1)}px, 0)`;
    };
    return state;
  }

  global.Studio3D = Studio3D;
  global.M4 = M4;
  global.createSlideStick = createSlideStick;
})(window);
