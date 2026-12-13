// Pygame 游戏开发板块（12 节）
// 浏览器端使用 Pyodide 的 pygame-ce，在离屏 Surface 上绘图与判题；
// 需要真实窗口、键鼠事件和音频设备的示例会标注「需本地运行」。
export default [
  {
    id: 'pg01', num: 'Pygame 01', title: 'Pygame 入门：Surface 与坐标', type: 'read', minutes: 40,
    packages: ['pygame-ce'],
    desc: '认识 Surface、Rect 和像素坐标，做出第一张可以保存、可以判题的游戏画布。',
    intro: 'Pygame 不是「一整套游戏引擎」，而是一层很薄的 2D 工具：画布、矩形、绘图、文字、精灵、碰撞、声音和事件。把这几块拆开练熟，游戏就只是把它们按时序组装起来。',
    sections: [
      {
        h: 'Surface：一块可以随意涂画的像素画布',
        p: [
          '在 Pygame 里，<code>Surface</code> 是一块内存中的图像。它有宽高、有像素颜色，可以画线、画圆、贴文字，也可以把另一张 Surface 贴上去。窗口只是把最终 Surface 显示到屏幕上，游戏逻辑完全可以在离屏 Surface 上完成。',
          '本站的 Pygame 课程正是利用这一点：判题脚本创建离屏 Surface，检查你画出的像素和尺寸，不依赖显卡或窗口，所以浏览器里也能稳定自动评分。',
        ],
        code: [{
          cap: '创建并绘制第一张画布', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

canvas = pygame.Surface((320, 180))
canvas.fill((18, 24, 38))
pygame.draw.rect(canvas, (0, 220, 180), pygame.Rect(40, 40, 80, 60))

print(canvas.get_size())
print(canvas.get_at((0, 0)))
print(canvas.get_at((50, 50)))`,
          out: '(320, 180)\nColor(18, 24, 38, 255)\nColor(0, 220, 180, 255)'
        }],
        tip: '把 Surface 想成一张画纸：<code>fill()</code> 刷底色，<code>draw.*</code> 往上画，<code>blit()</code> 把另一张画纸贴上来。'
      },
      {
        h: '坐标、Rect 与像素下标',
        p: [
          'Pygame 的坐标原点在左上角，x 向右增大，y 向下增大。一个位置写作 <code>(x, y)</code>；一个矩形用 <code>pygame.Rect(left, top, width, height)</code> 表示。',
          '取像素用 <code>get_at((x, y))</code>，返回一个 <code>Color</code>；颜色可以用 RGB 三元组，也可以带第四个 alpha 值。判题时检查关键像素，比截图比对更稳定。',
        ],
        code: [{
          cap: 'Rect 的常用属性', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

r = pygame.Rect(10, 20, 60, 40)
print(r.left, r.top, r.width, r.height)
print(r.right, r.bottom, r.center)
print(r.collidepoint((30, 30)))
r.move_ip(5, -5)
print(r.topleft)`,
          out: '10 20 60 40\n70 60 (40, 40)\nTrue\n(15, 15)'
        }],
        warn: '不要把 <code>Rect</code> 当成「画出来的矩形」。它只是位置和尺寸的描述；真正上色要用 <code>pygame.draw.rect(surface, color, rect)</code>。'
      },
      {
        h: '浏览器版与本地窗口版的区别',
        p: [
          '本站用 Pyodide 加载 <code>pygame-ce</code>，Surface、绘图、Rect、字体、Sprite、碰撞和数学工具都可以直接运行。判题只检查离屏画布，因此不会弹出游戏窗口。',
          '如果你要真正看到窗口、接收键盘鼠标事件、播放声音，请在电脑上安装 <code>pygame-ce</code> 后运行下面的完整循环。课程里的窗口示例会标注「需本地运行」，不会假装浏览器能开窗。',
        ],
        code: [{
          cap: '完整窗口循环（需本地运行）', run: false,
          code: String.raw`import pygame

pygame.init()
screen = pygame.display.set_mode((640, 480))
pygame.display.set_caption("我的第一个 Pygame 窗口")
clock = pygame.time.Clock()
running = True

while running:
    dt = clock.tick(60) / 1000
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False

    screen.fill((18, 24, 38))
    pygame.draw.circle(screen, (0, 220, 180), (320, 240), 80)
    pygame.display.flip()

pygame.quit()`
        }],
        tip: '浏览器课程先把「画什么、怎么动、何时碰撞」练熟；这些逻辑与窗口版完全共用，最后只需要把绘制目标从离屏 Surface 换成窗口。'
      }
    ],
    tasks: [
      {
        id: 'pg01-t1', title: '创建纯色画布', mode: 'tests',
        prompt: '<p>实现 <code>make_canvas(width, height, color)</code>：返回一个指定尺寸、并填充为 <code>color</code> 的 <code>pygame.Surface</code>。</p><p>例如 <code>make_canvas(200, 120, (12, 34, 56))</code> 的左上角与右下角都应该是这个颜色。</p>',
        starter: 'import pygame\n\ndef make_canvas(width, height, color):\n    pass\n',
        tests: String.raw`s = make_canvas(200, 120, (12, 34, 56))
assert isinstance(s, pygame.Surface), "应返回 pygame.Surface"
assert s.get_size() == (200, 120), f"尺寸不对：{s.get_size()}"
assert s.get_at((0, 0)) == (12, 34, 56), f"左上角颜色不对：{s.get_at((0, 0))}"
assert s.get_at((199, 119)) == (12, 34, 56), f"右下角颜色不对：{s.get_at((199, 119))}"
print("检查点通过")`,
        hint: '先 <code>pygame.Surface((width, height))</code>，再调用 <code>surface.fill(color)</code>，最后返回 surface。',
        solution: String.raw`import pygame

def make_canvas(width, height, color):
    surface = pygame.Surface((width, height))
    surface.fill(color)
    return surface`
      },
      {
        id: 'pg01-t2', title: '八乘八棋盘', mode: 'tests',
        prompt: '<p>实现 <code>checkerboard(size, light, dark)</code>：返回一个 <code>size × size</code> 的方形 Surface，画成 8×8 棋盘，左上角第一格用 <code>light</code>，相邻格交替使用 <code>dark</code>。</p><p>假设 <code>size</code> 能被 8 整除。</p>',
        starter: 'import pygame\n\ndef checkerboard(size, light, dark):\n    pass\n',
        tests: String.raw`s = checkerboard(80, (240, 240, 240), (30, 30, 30))
assert s.get_size() == (80, 80), f"尺寸不对：{s.get_size()}"
assert s.get_at((5, 5)) == (240, 240, 240), "左上角第一格应为 light"
assert s.get_at((15, 5)) == (30, 30, 30), "第二格应为 dark"
assert s.get_at((5, 15)) == (30, 30, 30), "第二行第一格应为 dark"
assert s.get_at((75, 75)) == (240, 240, 240), "右下角应为 light"
large = checkerboard(160, (255, 255, 255), (0, 0, 0))
assert large.get_at((10, 10)) == (255, 255, 255), "尺寸变化后格子也要跟着缩放"
print("检查点通过")`,
        hint: '格子边长是 <code>size // 8</code>；用两层循环和 <code>(row + col) % 2</code> 决定颜色，再 <code>draw.rect</code>。',
        solution: String.raw`import pygame

def checkerboard(size, light, dark):
    surface = pygame.Surface((size, size))
    cell = size // 8
    for row in range(8):
        for col in range(8):
            color = light if (row + col) % 2 == 0 else dark
            pygame.draw.rect(surface, color, (col * cell, row * cell, cell, cell))
    return surface`
      }
    ]
  },

  {
    id: 'pg02', num: 'Pygame 02', title: '绘图：矩形、圆、线与多边形', type: 'read', minutes: 40,
    packages: ['pygame-ce'],
    desc: '用 draw 模块组合基本图形，理解描边、填充和图层顺序。',
    intro: '游戏画面看起来复杂，拆开往往只是几十个矩形、圆和多边形按顺序叠出来。先掌握 draw 模块，再谈贴图和动画。',
    sections: [
      {
        h: '五个最常用的绘图函数',
        p: [
          '<code>pygame.draw.rect</code> 画矩形，<code>circle</code> 画圆，<code>line</code> 画线段，<code>polygon</code> 画多边形，<code>ellipse</code> 画椭圆。它们都接受目标 Surface、颜色和几何参数。',
          '最后一个参数 <code>width</code> 控制描边：省略或传 0 表示实心填充；传正整数表示只画指定像素宽的边框。',
        ],
        code: [{
          cap: '组合一张小海报', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

s = pygame.Surface((240, 160))
s.fill((12, 16, 28))
pygame.draw.rect(s, (0, 220, 180), (20, 20, 80, 50))
pygame.draw.circle(s, (255, 200, 0), (180, 50), 30)
pygame.draw.line(s, (255, 255, 255), (20, 120), (220, 120), 3)
pygame.draw.polygon(s, (120, 120, 255), [(60, 100), (120, 140), (60, 140)])

print(s.get_at((30, 30)))
print(s.get_at((180, 50)))
print(s.get_at((120, 120)))`,
          out: 'Color(0, 220, 180, 255)\nColor(255, 200, 0, 255)\nColor(255, 255, 255, 255)'
        }],
        tip: '后画的图形会盖住先画的图形。需要「背景 → 地面 → 角色 → UI」这样的层次时，按这个顺序画即可。'
      },
      {
        h: '空心与实心、边界与中心',
        p: [
          '画空心圆时，半径是外边界；边框向内占用像素。画矩形时，<code>width=0</code> 是实心，<code>width=2</code> 只画 2 像素边。',
          '圆的中心是整数坐标时，中心像素通常落在填充区域；半径太小或边框太宽时，中心可能被边框覆盖。判题应选择明确的中心或外缘像素，而不是依赖抗锯齿。',
        ],
        code: [{
          cap: '描边圆与同心圆', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

s = pygame.Surface((200, 200))
s.fill((0, 0, 0))
pygame.draw.circle(s, (255, 80, 80), (100, 100), 70, 4)
pygame.draw.circle(s, (255, 255, 255), (100, 100), 30)

print(s.get_at((100, 100)))
print(s.get_at((100, 33)))`,
          out: 'Color(255, 255, 255, 255)\nColor(255, 80, 80, 255)'
        }],
        warn: 'Pygame 的 draw 不做抗锯齿，边缘会比较硬。需要平滑效果时，用更大的 Surface 绘制后再 <code>pygame.transform.smoothscale</code> 缩小。'
      }
    ],
    tasks: [
      {
        id: 'pg02-t1', title: '画一个三层靶心', mode: 'tests',
        prompt: '<p>实现 <code>draw_target(size)</code>：在黑色方形 Surface 上画三层同心圆，外圈红色、中圈白色、内圈红色，圆心在画布中央。</p><p>外圈半径取 <code>size * 0.4</code>，中圈 <code>size * 0.25</code>，内圈 <code>size * 0.1</code>，都画实心。</p>',
        starter: 'import pygame\n\ndef draw_target(size):\n    pass\n',
        tests: String.raw`s = draw_target(200)
assert s.get_size() == (200, 200)
assert s.get_at((100, 100)) == (220, 40, 40), "中心应为内圈红色"
assert s.get_at((100, 60)) == (245, 245, 245), "中圈应为白色"
assert s.get_at((100, 30)) == (220, 40, 40), "外圈应为红色"
assert s.get_at((0, 0)) == (0, 0, 0), "圆外应保留黑色背景"
print("检查点通过")`,
        hint: '圆心的 <code>center=(size // 2, size // 2)</code>；从外到内依次画，内层会覆盖外层。',
        solution: String.raw`import pygame

def draw_target(size):
    s = pygame.Surface((size, size))
    s.fill((0, 0, 0))
    c = (size // 2, size // 2)
    pygame.draw.circle(s, (220, 40, 40), c, int(size * 0.4))
    pygame.draw.circle(s, (245, 245, 245), c, int(size * 0.25))
    pygame.draw.circle(s, (220, 40, 40), c, int(size * 0.1))
    return s`
      },
      {
        id: 'pg02-t2', title: '三色旗', mode: 'tests',
        prompt: '<p>实现 <code>draw_flag(width, height)</code>：返回一张横向三色旗，从上到下依次为红、白、蓝三个等高横条。</p><p>颜色固定为 <code>(220, 40, 40)</code>、<code>(245, 245, 245)</code>、<code>(30, 80, 220)</code>。</p>',
        starter: 'import pygame\n\ndef draw_flag(width, height):\n    pass\n',
        tests: String.raw`f = draw_flag(300, 180)
assert f.get_size() == (300, 180)
assert f.get_at((150, 20)) == (220, 40, 40)
assert f.get_at((150, 90)) == (245, 245, 245)
assert f.get_at((150, 160)) == (30, 80, 220)
assert f.get_at((0, 0)) == f.get_at((299, 0)), "每一行都应铺满整幅宽度"
print("检查点通过")`,
        hint: '每条高度为 <code>height // 3</code>；最后一条用剩余高度，避免除不尽时底部留空。',
        solution: String.raw`import pygame

def draw_flag(width, height):
    f = pygame.Surface((width, height))
    band = height // 3
    pygame.draw.rect(f, (220, 40, 40), (0, 0, width, band))
    pygame.draw.rect(f, (245, 245, 245), (0, band, width, band))
    pygame.draw.rect(f, (30, 80, 220), (0, band * 2, width, height - band * 2))
    return f`
      }
    ]
  },

  {
    id: 'pg03', num: 'Pygame 03', title: '颜色、透明度与图层', type: 'read', minutes: 45,
    packages: ['pygame-ce'],
    desc: '理解 RGB、alpha 通道和 SRCALPHA，做半透明光晕与颜色插值。',
    intro: '颜色不只是三个数字。游戏里的高亮、阴影、血条渐变和爆炸光晕，都依赖 alpha 混合与颜色空间的选择。',
    sections: [
      {
        h: 'RGB、Color 与 alpha',
        p: [
          '颜色写作 <code>(r, g, b)</code>，每个分量 0–255；带透明度时写作 <code>(r, g, b, a)</code>，a=0 全透明、a=255 不透明。',
          '<code>pygame.Color</code> 支持 <code>lerp</code> 插值、<code>hsva</code> 色相空间和 <code>normalize()</code>。做渐变时直接用 <code>c1.lerp(c2, t)</code> 比手写三个通道更清楚。',
        ],
        code: [{
          cap: '颜色插值', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

red = pygame.Color(220, 40, 40)
blue = pygame.Color(30, 80, 220)
print(red.lerp(blue, 0.5))
print(pygame.Color(255, 0, 0, 128).a)`,
          out: 'Color(125, 60, 130, 255)\n128'
        }],
        tip: '两个颜色的 alpha 都是 255 时，<code>lerp</code> 结果的 alpha 也是 255；透明度要单独处理。'
      },
      {
        h: 'SRCALPHA：让图层真正透明',
        p: [
          '普通 <code>Surface</code> 没有透明通道，<code>fill((0,0,0,0))</code> 仍然是不透明的黑。需要透明图层时，创建时加 <code>pygame.SRCALPHA</code>。',
          '把带 alpha 的 Surface <code>blit</code> 到背景上，Pygame 会按 alpha 混合像素。半透明的光晕、雾、阴影都用这个办法。',
        ],
        code: [{
          cap: '半透明光晕', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

glow = pygame.Surface((200, 200), pygame.SRCALPHA)
glow.fill((0, 0, 0, 0))
pygame.draw.circle(glow, (255, 80, 80, 120), (100, 100), 60)

print(glow.get_at((100, 100)))
print(glow.get_at((0, 0)))`,
          out: 'Color(255, 80, 80, 120)\nColor(0, 0, 0, 0)'
        }],
        warn: '先 <code>fill((0, 0, 0, 0))</code> 清空透明层，否则某些平台上未初始化区域的 alpha 可能不是 0。'
      }
    ],
    tasks: [
      {
        id: 'pg03-t1', title: '按比例混合两种颜色', mode: 'tests',
        prompt: '<p>实现 <code>mix(c1, c2, t)</code>：返回 <code>c1</code> 到 <code>c2</code> 的线性插值颜色，<code>t=0</code> 返回 c1，<code>t=1</code> 返回 c2。</p><p>输入可以是 RGB 元组；返回 <code>pygame.Color</code>。请把 <code>t</code> 限制在 0–1。</p>',
        starter: 'import pygame\n\ndef mix(c1, c2, t):\n    pass\n',
        tests: String.raw`m = mix((0, 0, 0), (255, 255, 255), 0.5)
assert isinstance(m, pygame.Color)
assert tuple(m)[:3] == (128, 128, 128), f"中点颜色不对：{tuple(m)}"
assert tuple(mix((10, 20, 30), (40, 50, 60), 0))[:3] == (10, 20, 30)
assert tuple(mix((10, 20, 30), (40, 50, 60), 1))[:3] == (40, 50, 60)
assert tuple(mix((0, 0, 0), (10, 10, 10), 2))[:3] == (10, 10, 10), "t 超过 1 应截断"
print("检查点通过")`,
        hint: '可以先 <code>max(0, min(1, t))</code>，再把两个颜色转成 <code>pygame.Color</code> 后调用 <code>lerp</code>。',
        solution: String.raw`import pygame

def mix(c1, c2, t):
    t = max(0, min(1, t))
    return pygame.Color(*c1[:3]).lerp(pygame.Color(*c2[:3]), t)`
      },
      {
        id: 'pg03-t2', title: '透明光晕层', mode: 'tests',
        prompt: '<p>实现 <code>make_glow(size)</code>：返回一张 <code>size × size</code>、背景全透明的 SRCALPHA Surface，在正中央画一个半径 <code>size * 0.3</code>、颜色 <code>(255, 80, 80, 160)</code> 的实心圆。</p>',
        starter: 'import pygame\n\ndef make_glow(size):\n    pass\n',
        tests: String.raw`g = make_glow(200)
assert g.get_flags() & pygame.SRCALPHA, "应使用 SRCALPHA 创建透明图层"
assert g.get_size() == (200, 200)
assert g.get_at((0, 0))[3] == 0, "角落应完全透明"
assert g.get_at((100, 100)) == (255, 80, 80, 160), f"中心 alpha 不对：{g.get_at((100, 100))}"
print("检查点通过")`,
        hint: '创建时传 <code>pygame.SRCALPHA</code>，先 <code>fill((0, 0, 0, 0))</code>，再画圆。',
        solution: String.raw`import pygame

def make_glow(size):
    g = pygame.Surface((size, size), pygame.SRCALPHA)
    g.fill((0, 0, 0, 0))
    pygame.draw.circle(g, (255, 80, 80, 160), (size // 2, size // 2), int(size * 0.3))
    return g`
      }
    ]
  },

  {
    id: 'pg04', num: 'Pygame 04', title: '文字、字体与 HUD', type: 'read', minutes: 45,
    packages: ['pygame-ce'],
    desc: '用 font.render 生成文字图层，做出分数、生命值和居中标签。',
    intro: '玩家看不到变量，只看到 HUD。分数、生命、倒计时和提示语都要先渲染成 Surface，再贴到画面上。',
    sections: [
      {
        h: '字体初始化与 render',
        p: [
          '使用字体前要调用 <code>pygame.font.init()</code>（<code>pygame.init()</code> 也会顺带初始化）。<code>pygame.font.Font(None, 36)</code> 使用默认字体，第二个参数是字号。',
          '<code>font.render(text, antialias, color, background)</code> 返回一张文字 Surface。开启抗锯齿会让边缘更平滑，但判题时不要依赖单个边缘像素。',
        ],
        code: [{
          cap: '渲染一行分数文字', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

pygame.font.init()
font = pygame.font.Font(None, 36)
label = font.render("SCORE 120", True, (255, 255, 255), (18, 24, 38))

print(label.get_width() > 0, label.get_height() > 0)
print(label.get_at((0, 0)))
print(label.get_rect(center=(160, 40)).center)`,
          out: 'True True\nColor(18, 24, 38, 255)\n(160, 40)'
        }],
        tip: '文字 Surface 的背景色可以省略；省略后背景透明，适合叠在游戏画面上。'
      },
      {
        h: '把文字放到指定位置',
        p: [
          '<code>Surface.get_rect()</code> 返回以 <code>(0,0)</code> 为左上角的矩形；设置 <code>rect.center</code>、<code>rect.topright</code> 等属性后再 <code>blit</code>，就能精确对齐。',
          'HUD 通常固定在屏幕边缘：左上角放生命，右上角放分数，底部放提示。用 <code>width - rect.width - margin</code> 计算右对齐位置，比硬编码坐标更稳。',
        ],
        code: [{
          cap: '右上角分数', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

pygame.font.init()
screen = pygame.Surface((320, 180))
screen.fill((18, 24, 38))
font = pygame.font.Font(None, 28)
score = font.render("120", True, (255, 220, 80))
rect = score.get_rect()
rect.topright = (320 - 12, 10)
screen.blit(score, rect)
print(rect.right, rect.top)
print(screen.get_at((rect.centerx, rect.centery)) != (18, 24, 38))`,
          out: '308 10\nTrue'
        }],
        warn: '不要用 <code>font.render</code> 每帧生成大量新文字。分数不变时缓存 Surface；只有数值变化才重新渲染。'
      }
    ],
    tasks: [
      {
        id: 'pg04-t1', title: '生成居中标签', mode: 'tests',
        prompt: '<p>实现 <code>make_label(text, size, fg, bg)</code>：用默认字体、指定字号渲染文字，开启抗锯齿，背景使用 <code>bg</code>，返回文字 Surface。</p><p>判分会检查尺寸大于 0、四角是背景色。</p>',
        starter: 'import pygame\n\ndef make_label(text, size, fg, bg):\n    pass\n',
        tests: String.raw`pygame.font.init()
label = make_label("LEVEL 1", 32, (255, 255, 255), (20, 20, 20))
assert isinstance(label, pygame.Surface)
assert label.get_width() > 0 and label.get_height() > 0
assert label.get_at((0, 0))[:3] == (20, 20, 20), f"背景不对：{label.get_at((0, 0))}"
assert label.get_at((label.get_width() - 1, 0))[:3] == (20, 20, 20)
print("检查点通过")`,
        hint: '<code>pygame.font.Font(None, size).render(text, True, fg, bg)</code>。',
        solution: String.raw`import pygame

def make_label(text, size, fg, bg):
    pygame.font.init()
    font = pygame.font.Font(None, size)
    return font.render(text, True, fg, bg)`
      },
      {
        id: 'pg04-t2', title: '右上角分数 HUD', mode: 'tests',
        prompt: '<p>实现 <code>draw_hud(surface, score)</code>：在画面右上角绘制 <code>score</code>，距右边和上边各 10 像素；白字、字号 24、抗锯齿、透明背景。返回文字矩形 <code>Rect</code>。</p>',
        starter: 'import pygame\n\ndef draw_hud(surface, score):\n    pass\n',
        tests: String.raw`pygame.font.init()
s = pygame.Surface((320, 180))
s.fill((18, 24, 38))
r = draw_hud(s, 99)
assert isinstance(r, pygame.Rect)
assert r.right == 310, f"应距右边 10 像素，当前 {r.right}"
assert r.top == 10, f"应距上边 10 像素，当前 {r.top}"
changed = any(s.get_at((x, y)) != (18, 24, 38) for x in range(r.left, r.right) for y in range(r.top, r.bottom))
assert changed, "画面上没有出现文字像素"
print("检查点通过")`,
        hint: '先 <code>font.render(str(score), True, (255,255,255))</code>，再设置 <code>rect.topright = (surface.get_width() - 10, 10)</code>，最后 <code>blit</code>。',
        solution: String.raw`import pygame

def draw_hud(surface, score):
    pygame.font.init()
    font = pygame.font.Font(None, 24)
    text = font.render(str(score), True, (255, 255, 255))
    rect = text.get_rect()
    rect.topright = (surface.get_width() - 10, 10)
    surface.blit(text, rect)
    return rect`
      }
    ]
  },

  {
    id: 'pg05', num: 'Pygame 05', title: '矩形、移动与边界', type: 'read', minutes: 40,
    packages: ['pygame-ce'],
    desc: '用 Rect 管理角色位置，掌握移动、夹取和碰撞检测的坐标基础。',
    intro: '游戏里的「角色」通常不是一张图，而是一个矩形加一张图。所有移动、碰撞和镜头判断，先落到矩形上。',
    sections: [
      {
        h: 'Rect 的移动与夹取',
        p: [
          '<code>rect.move(dx, dy)</code> 返回新矩形，<code>move_ip</code> 原地修改。角色移动时保留旧矩形，碰撞失败可以回退。',
          '把角色限制在屏幕内，常用 <code>rect.clamp_ip(bounds)</code>；它会把整个矩形推回边界内。若只想限制中心点，另写逻辑。',
        ],
        code: [{
          cap: '边界夹取', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

bounds = pygame.Rect(0, 0, 240, 180)
player = pygame.Rect(220, 20, 40, 40)
player.clamp_ip(bounds)
print(player)
player.move_ip(-300, 0)
player.clamp_ip(bounds)
print(player.topleft)`,
          out: 'Rect(200, 20, 40, 40)\n(0, 20)'
        }],
        tip: '边界矩形用 <code>pygame.Rect(0, 0, width, height)</code>，它的 <code>right/bottom</code> 是开区间，刚好容纳到 width-1 的像素。'
      },
      {
        h: 'collidepoint 与 colliderect',
        p: [
          '<code>rect.collidepoint(point)</code> 判断点是否在矩形内，适合鼠标点击；<code>rect.colliderect(other)</code> 判断两个矩形是否相交，适合角色与敌人、子弹与砖块。',
          '两个矩形只接触边不算相交；需要「擦边也算」时，先把矩形扩大 1–2 像素再判断。',
        ],
        code: [{
          cap: '碰撞判断', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

a = pygame.Rect(10, 10, 40, 40)
b = pygame.Rect(45, 20, 30, 30)
c = pygame.Rect(60, 60, 20, 20)
print(a.colliderect(b))
print(a.colliderect(c))
print(a.collidepoint((15, 15)))`,
          out: 'True\nFalse\nTrue'
        }],
        warn: '<code>Rect</code> 的坐标和尺寸都是整数。需要亚像素移动时，用浮点变量保存真实位置，渲染前再 <code>int()</code> 到 Rect，避免累积抖动。'
      }
    ],
    tasks: [
      {
        id: 'pg05-t1', title: '移动并夹在边界内', mode: 'tests',
        prompt: '<p>实现 <code>move_rect(rect, dx, dy, bounds)</code>：复制传入的矩形，移动 <code>(dx, dy)</code>，再用 <code>bounds</code> 夹取，返回新矩形，不修改原矩形。</p>',
        starter: 'import pygame\n\ndef move_rect(rect, dx, dy, bounds):\n    pass\n',
        tests: String.raw`bounds = pygame.Rect(0, 0, 200, 100)
original = pygame.Rect(150, 0, 40, 40)
moved = move_rect(original, 100, 100, bounds)
assert moved.topleft == (160, 60), f"夹取结果不对：{moved}"
assert original.topleft == (150, 0), "不应修改原矩形"
assert move_rect(pygame.Rect(0, 0, 40, 40), -20, -20, bounds).topleft == (0, 0)
print("检查点通过")`,
        hint: '用 <code>rect.move(dx, dy)</code> 得到副本，再 <code>copy.clamp_ip(bounds)</code>。',
        solution: String.raw`import pygame

def move_rect(rect, dx, dy, bounds):
    moved = rect.move(dx, dy)
    moved.clamp_ip(bounds)
    return moved`
      },
      {
        id: 'pg05-t2', title: '判断矩形是否完全在画面内', mode: 'tests',
        prompt: '<p>实现 <code>inside(rect, bounds)</code></p><p>当 <code>rect</code> 完全落在 <code>bounds</code> 内（含边界）时返回 True，否则 False。</p>',
        starter: 'import pygame\n\ndef inside(rect, bounds):\n    pass\n',
        tests: String.raw`b = pygame.Rect(0, 0, 100, 100)
assert inside(pygame.Rect(10, 10, 20, 20), b) is True
assert inside(pygame.Rect(0, 0, 100, 100), b) is True
assert inside(pygame.Rect(-1, 0, 10, 10), b) is False
assert inside(pygame.Rect(90, 90, 20, 20), b) is False
print("检查点通过")`,
        hint: '比较四条边：<code>rect.left >= bounds.left</code> 等；四个条件同时成立才返回 True。',
        solution: String.raw`import pygame

def inside(rect, bounds):
    return (rect.left >= bounds.left and rect.top >= bounds.top
            and rect.right <= bounds.right and rect.bottom <= bounds.bottom)`
      }
    ]
  },

  {
    id: 'pg06', num: 'Pygame 06', title: '游戏循环与 delta time', type: 'read', minutes: 50,
    packages: ['pygame-ce'],
    desc: '理解帧、秒和固定更新，用 delta time 让移动速度不随帧率变化。',
    intro: '游戏循环每帧做三件事：收输入、更新状态、画画面。真正决定手感的，是「每秒移动多少」，不是「每帧移动多少」。',
    sections: [
      {
        h: '帧率、clock.tick 与 dt',
        p: [
          '<code>clock.tick(60)</code> 把循环限制在约每秒 60 帧，并返回这一帧经过的毫秒数。除以 1000 得到秒数 <code>dt</code>。',
          '速度用「单位/秒」定义，更新时乘 <code>dt</code>：<code>x += vx * dt</code>。这样 30 帧和 144 帧下，角色一秒钟走的距离一致。',
        ],
        code: [{
          cap: '固定步长更新', run: true,
          code: String.raw`def step(pos, vel, dt):
    x, y = pos
    vx, vy = vel
    return (x + vx * dt, y + vy * dt)

p = (0, 0)
for _ in range(4):
    p = step(p, (10, 0), 0.25)
print(p)`,
          out: '(10.0, 0.0)'
        }],
        tip: '把「更新」写成纯函数，传入位置、速度和时间，返回新位置。这样不依赖窗口也能单元测试。'
      },
      {
        h: '固定时间步与可变时间步',
        p: [
          '简单游戏直接用 <code>dt</code> 更新即可。物理模拟或联网同步通常用固定步长：把累计时间切成 1/60 秒的小步，避免不同帧率下结果漂移。',
          '如果某一帧卡顿导致 <code>dt</code> 很大，先把它截断到 0.05 秒，再做更新；否则角色可能一帧穿过整面墙。',
        ],
        code: [{
          cap: '截断过大的 dt', run: true,
          code: String.raw`def safe_dt(raw):
    return min(raw, 0.05)

print(safe_dt(0.016))
print(safe_dt(0.25))`,
          out: '0.016\n0.05'
        }],
        warn: '不要用 <code>time.sleep</code> 控制游戏节奏；它会让整个线程停住。用 <code>clock.tick</code> 或时间差。'
      }
    ],
    tasks: [
      {
        id: 'pg06-t1', title: '按时间推进位置', mode: 'tests',
        prompt: '<p>实现 <code>step(pos, vel, dt)</code>：<code>pos</code> 和 <code>vel</code> 是 <code>(x, y)</code> 元组，返回新的浮点坐标，按 <code>pos + vel * dt</code> 计算。</p>',
        starter: 'def step(pos, vel, dt):\n    pass\n',
        tests: String.raw`p = step((10, 20), (4, -2), 0.5)
assert abs(p[0] - 12) < 1e-9 and abs(p[1] - 19) < 1e-9, f"结果不对：{p}"
q = step((0, 0), (0, 0), 10)
assert q == (0, 0)
print("检查点通过")`,
        hint: '分别计算 x 和 y，返回一个二元组；不要在原地修改传入的元组（它不可变）。',
        solution: String.raw`def step(pos, vel, dt):
    x, y = pos
    vx, vy = vel
    return (x + vx * dt, y + vy * dt)`
      },
      {
        id: 'pg06-t2', title: '模拟一秒的移动', mode: 'tests',
        prompt: '<p>实现 <code>simulate(pos, vel, seconds, fps)</code></p><p>按 <code>1/fps</code> 的固定步长重复调用 <code>step</code>，模拟指定秒数，返回最终位置。假设 <code>seconds * fps</code> 是整数。</p>',
        starter: 'def simulate(pos, vel, seconds, fps):\n    pass\n',
        tests: String.raw`p = simulate((0, 0), (100, 0), 1, 60)
assert abs(p[0] - 100) < 1e-6 and abs(p[1]) < 1e-6, f"结果不对：{p}"
p2 = simulate((5, 5), (0, -60), 2, 30)
assert abs(p2[0] - 5) < 1e-6 and abs(p2[1] + 115) < 1e-6, f"结果不对：{p2}"
print("检查点通过")`,
        hint: '循环次数是 <code>int(seconds * fps)</code>，每次 <code>dt = 1 / fps</code>。',
        solution: String.raw`def step(pos, vel, dt):
    x, y = pos
    vx, vy = vel
    return (x + vx * dt, y + vy * dt)

def simulate(pos, vel, seconds, fps):
    dt = 1 / fps
    for _ in range(int(seconds * fps)):
        pos = step(pos, vel, dt)
    return pos`
      }
    ]
  },

  {
    id: 'pg07', num: 'Pygame 07', title: '键盘输入与事件', type: 'read', minutes: 45,
    packages: ['pygame-ce'],
    desc: '把按键状态转成方向向量，理解事件队列与持续按住的区别。',
    intro: '事件适合「按下一次」的动作，按键状态适合「持续移动」。混淆两者，就会出现走一步停一步或按下没反应。',
    sections: [
      {
        h: '事件队列与 KEYDOWN',
        p: [
          '<code>pygame.event.get()</code> 取出这一帧累积的事件；<code>KEYDOWN</code> 是按下瞬间，<code>KEYUP</code> 是松开瞬间。',
          '跳跃、开枪、暂停适合用 <code>KEYDOWN</code>；左右移动适合轮询 <code>pygame.key.get_pressed()</code>，因为它反映「当前是否按住」。',
        ],
        code: [{
          cap: '构造并读取按键事件', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

e = pygame.event.Event(pygame.KEYDOWN, key=pygame.K_RIGHT)
print(e.type == pygame.KEYDOWN)
print(e.key == pygame.K_RIGHT)`,
          out: 'True\nTrue'
        }],
        tip: '事件对象是普通数据结构，测试里可以手动构造，不需要真的开窗口按键。'
      },
      {
        h: '把按键变成方向向量',
        p: [
          '左右键给出 x 方向，上下键给出 y 方向。同时按两个方向时，如果直接相加，斜向速度会是 <code>√2</code> 倍；需要归一化，保持速度一致。',
          '归一化公式：<code>dx / length</code>、<code>dy / length</code>，其中 <code>length = math.hypot(dx, dy)</code>。只有 length 大于 0 时才除。',
        ],
        code: [{
          cap: '归一化方向', run: true,
          code: String.raw`import math

def direction(keys):
    dx = (1 if "right" in keys else 0) - (1 if "left" in keys else 0)
    dy = (1 if "down" in keys else 0) - (1 if "up" in keys else 0)
    n = math.hypot(dx, dy)
    return (dx / n, dy / n) if n else (0, 0)

print(direction({"right"}))
print(direction({"right", "up"}))`,
          out: '(1.0, 0.0)\n(0.7071067811865475, -0.7071067811865475)'
        }],
        warn: '不要同时处理 <code>KEYDOWN</code> 和轮询按键来做同一件事，否则一次按键会移动两倍距离。'
      }
    ],
    tasks: [
      {
        id: 'pg07-t1', title: '按键转单位方向', mode: 'tests',
        prompt: '<p>实现 <code>key_vector(keys, speed)</code></p><p><code>keys</code> 是包含 <code>pygame.K_LEFT/K_RIGHT/K_UP/K_DOWN</code> 的集合。返回 <code>(dx, dy)</code>，长度等于 <code>speed</code>；没有方向键时返回 <code>(0, 0)</code>；斜向要归一化。</p>',
        starter: 'import pygame\nimport math\n\ndef key_vector(keys, speed):\n    pass\n',
        tests: String.raw`import math
v = key_vector({pygame.K_RIGHT}, 5)
assert v == (5, 0), f"右移不对：{v}"
v = key_vector({pygame.K_LEFT, pygame.K_UP}, 10)
assert abs(math.hypot(*v) - 10) < 1e-9, f"斜向长度应为 10：{v}"
assert v[0] < 0 and v[1] < 0
assert key_vector(set(), 7) == (0, 0)
print("检查点通过")`,
        hint: '先算 dx/dy 的 -1、0、1，再用 <code>math.hypot(dx, dy)</code> 归一化并乘 speed。',
        solution: String.raw`import pygame
import math

def key_vector(keys, speed):
    dx = (1 if pygame.K_RIGHT in keys else 0) - (1 if pygame.K_LEFT in keys else 0)
    dy = (1 if pygame.K_DOWN in keys else 0) - (1 if pygame.K_UP in keys else 0)
    n = math.hypot(dx, dy)
    if not n:
        return (0, 0)
    return (dx / n * speed, dy / n * speed)`
      },
      {
        id: 'pg07-t2', title: '按住方向键移动角色', mode: 'tests',
        prompt: '<p>实现 <code>move_with_keys(rect, keys, speed, bounds)</code></p><p>用 <code>key_vector(keys, speed)</code> 的方向移动矩形，再夹在 <code>bounds</code> 内，返回新矩形。速度按像素/帧处理。</p>',
        starter: 'import pygame\n\ndef move_with_keys(rect, keys, speed, bounds):\n    pass\n',
        tests: String.raw`b = pygame.Rect(0, 0, 200, 100)
r = pygame.Rect(50, 50, 20, 20)
out = move_with_keys(r, {pygame.K_RIGHT}, 10, b)
assert out.topleft == (60, 50), f"右移结果不对：{out}"
out = move_with_keys(pygame.Rect(180, 50, 20, 20), {pygame.K_RIGHT}, 50, b)
assert out.right == 200, "应被右边界夹住"
assert r.topleft == (50, 50), "不应修改原矩形"
print("检查点通过")`,
        hint: '复用上一题的 <code>key_vector</code>，把结果四舍五入或转成整数后调用 <code>rect.move</code> 与 <code>clamp_ip</code>。',
        solution: String.raw`import pygame
import math

def key_vector(keys, speed):
    dx = (1 if pygame.K_RIGHT in keys else 0) - (1 if pygame.K_LEFT in keys else 0)
    dy = (1 if pygame.K_DOWN in keys else 0) - (1 if pygame.K_UP in keys else 0)
    n = math.hypot(dx, dy)
    if not n:
        return (0, 0)
    return (dx / n * speed, dy / n * speed)

def move_with_keys(rect, keys, speed, bounds):
    vx, vy = key_vector(keys, speed)
    moved = rect.move(round(vx), round(vy))
    moved.clamp_ip(bounds)
    return moved`
      }
    ]
  },

  {
    id: 'pg08', num: 'Pygame 08', title: '精灵、Group 与批量更新', type: 'read', minutes: 50,
    packages: ['pygame-ce'],
    desc: '把角色和道具封装成 Sprite，用 Group 统一更新、绘制和遍历。',
    intro: '当画面里只有一两个对象，直接画就行；当对象变成几十个子弹、金币、敌人，就需要 Sprite 与 Group 来管理生命周期。',
    sections: [
      {
        h: 'Sprite 的两个必备属性',
        p: [
          '一个 <code>pygame.sprite.Sprite</code> 至少要有 <code>image</code>（画什么）和 <code>rect</code>（在哪里、多大）。',
          '子类在 <code>__init__</code> 里调用 <code>super().__init__()</code>，然后设置这两个属性；<code>update()</code> 负责每帧改变状态。',
        ],
        code: [{
          cap: '定义一个玩家精灵', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

class Player(pygame.sprite.Sprite):
    def __init__(self, pos):
        super().__init__()
        self.image = pygame.Surface((30, 30))
        self.image.fill((0, 220, 180))
        self.rect = self.image.get_rect(topleft=pos)

    def update(self, dx, dy):
        self.rect.move_ip(dx, dy)

p = Player((10, 20))
p.update(5, 0)
print(p.rect.topleft)
print(p.image.get_size())`,
          out: '(15, 20)\n(30, 30)'
        }],
        tip: '<code>image</code> 不一定是纯色块，也可以是 <code>pygame.image.load()</code> 加载的图片或 <code>font.render</code> 生成的文字。'
      },
      {
        h: 'Group 的添加、更新与绘制',
        p: [
          '<code>pygame.sprite.Group</code> 是一个容器，支持 <code>add</code>、<code>remove</code>、<code>update</code> 和 <code>draw(surface)</code>。',
          '<code>group.draw(surface)</code> 会按精灵的 <code>rect</code> 把 <code>image</code> 贴上去。它不会自动排序；需要按 y 坐标排序时，自己遍历并先画靠后的对象。',
        ],
        code: [{
          cap: '批量创建与绘制金币', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

class Coin(pygame.sprite.Sprite):
    def __init__(self, pos):
        super().__init__()
        self.image = pygame.Surface((12, 12))
        self.image.fill((255, 210, 60))
        self.rect = self.image.get_rect(center=pos)

coins = pygame.sprite.Group()
for x in (40, 80, 120):
    coins.add(Coin((x, 50)))

canvas = pygame.Surface((160, 100))
canvas.fill((18, 24, 38))
coins.draw(canvas)
print(len(coins))
print(canvas.get_at((40, 50)))`,
          out: '3\nColor(255, 210, 60, 255)'
        }],
        warn: '不要在遍历 Group 的同时随意 <code>remove</code> 元素。先收集要删除的列表，循环结束后统一删除。'
      }
    ],
    tasks: [
      {
        id: 'pg08-t1', title: '实现可移动的 Player 精灵', mode: 'tests',
        prompt: '<p>实现 <code>Player(pygame.sprite.Sprite)</code>：构造参数 <code>(pos, color=(0, 220, 180))</code>，生成 30×30 的纯色 <code>image</code>，<code>rect</code> 左上角放在 <code>pos</code>。</p><p>实现 <code>update(dx, dy)</code> 移动矩形。判分会检查类型、尺寸、颜色和位置。</p>',
        starter: 'import pygame\n\nclass Player(pygame.sprite.Sprite):\n    def __init__(self, pos, color=(0, 220, 180)):\n        pass\n\n    def update(self, dx, dy):\n        pass\n',
        tests: String.raw`p = Player((10, 20), (255, 100, 0))
assert isinstance(p, pygame.sprite.Sprite)
assert p.image.get_size() == (30, 30)
assert p.image.get_at((5, 5)) == (255, 100, 0)
assert p.rect.topleft == (10, 20)
p.update(7, -3)
assert p.rect.topleft == (17, 17), f"移动结果不对：{p.rect}"
print("检查点通过")`,
        hint: '<code>super().__init__()</code>；<code>self.image = pygame.Surface((30, 30))</code>；<code>self.rect = self.image.get_rect(topleft=pos)</code>；<code>update</code> 用 <code>move_ip</code>。',
        solution: String.raw`import pygame

class Player(pygame.sprite.Sprite):
    def __init__(self, pos, color=(0, 220, 180)):
        super().__init__()
        self.image = pygame.Surface((30, 30))
        self.image.fill(color)
        self.rect = self.image.get_rect(topleft=pos)

    def update(self, dx, dy):
        self.rect.move_ip(dx, dy)`
      },
      {
        id: 'pg08-t2', title: '批量生成金币组', mode: 'tests',
        prompt: '<p>实现 <code>make_coins(positions)</code></p><p>返回一个 <code>pygame.sprite.Group</code>，里面每个位置一个 12×12 的黄色金币精灵，<code>rect.center</code> 等于该位置。颜色固定 <code>(255, 210, 60)</code>。</p>',
        starter: 'import pygame\n\ndef make_coins(positions):\n    pass\n',
        tests: String.raw`g = make_coins([(40, 50), (80, 50), (120, 50)])
assert isinstance(g, pygame.sprite.Group)
assert len(g) == 3
centers = sorted(s.rect.center for s in g.sprites())
assert centers == [(40, 50), (80, 50), (120, 50)], f"位置不对：{centers}"
assert all(s.image.get_size() == (12, 12) for s in g)
print("检查点通过")`,
        hint: '循环 <code>positions</code>，每个位置创建一个 Coin 子类实例或简单 <code>Sprite</code>，再 <code>group.add(sprite)</code>。',
        solution: String.raw`import pygame

class Coin(pygame.sprite.Sprite):
    def __init__(self, pos):
        super().__init__()
        self.image = pygame.Surface((12, 12))
        self.image.fill((255, 210, 60))
        self.rect = self.image.get_rect(center=pos)

def make_coins(positions):
    group = pygame.sprite.Group()
    for pos in positions:
        group.add(Coin(pos))
    return group`
      }
    ]
  },

  {
    id: 'pg09', num: 'Pygame 09', title: '碰撞、拾取与计分', type: 'read', minutes: 45,
    packages: ['pygame-ce'],
    desc: '用 colliderect 与 spritecollide 做拾取、扣血和得分，管理对象删除。',
    intro: '碰撞检测本身很简单，难的是「碰撞后做什么」：加分、删除、反弹、扣血、播放音效，以及避免同一帧重复触发。',
    sections: [
      {
        h: '矩形碰撞与精灵碰撞',
        p: [
          '两个 <code>Rect</code> 用 <code>colliderect</code>；Sprite 与 Group 用 <code>pygame.sprite.spritecollide(sprite, group, dokill)</code>。',
          '<code>dokill=True</code> 会在碰撞时自动把命中的精灵从 Group 删除，适合金币、子弹；需要保留对象时传 False。',
        ],
        code: [{
          cap: '拾取金币', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

class Coin(pygame.sprite.Sprite):
    def __init__(self, x, y):
        super().__init__()
        self.image = pygame.Surface((10, 10))
        self.rect = self.image.get_rect(center=(x, y))

coins = pygame.sprite.Group(Coin(30, 30), Coin(80, 80))
player = pygame.sprite.Sprite()
player.rect = pygame.Rect(20, 20, 20, 20)
hit = pygame.sprite.spritecollide(player, coins, True)
print(len(hit), len(coins))`,
          out: '1 1'
        }],
        tip: '调试碰撞时先把所有 <code>rect</code> 画成空心框，肉眼确认位置；大多数「明明碰到却没反应」都是矩形没同步。'
      },
      {
        h: '得分与去重',
        p: [
          '每拾取一个金币加固定分数，删除金币，更新 HUD。不要在 <code>for</code> 循环里边遍历边删除，先收集命中列表再处理。',
          '如果同一个金币可能被连续多帧判定碰撞，删除或标记 <code>alive=False</code> 是必要的，否则分数会重复增加。',
        ],
        code: [{
          cap: '碰撞后计分', run: true,
          code: String.raw`import os
os.environ["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
import pygame

player = pygame.Rect(0, 0, 20, 20)
coins = [pygame.Rect(10, 0, 10, 10), pygame.Rect(50, 0, 10, 10)]
score = 0
for coin in coins:
    if player.colliderect(coin):
        score += 10
        coins.remove(coin)
print(score, len(coins))`,
          out: '10 1'
        }],
        warn: '在遍历列表时 <code>remove</code> 当前元素会跳过下一个元素。用副本遍历，或先记录命中对象。'
      }
    ],
    tasks: [
      {
        id: 'pg09-t1', title: '拾取金币并加分', mode: 'tests',
        prompt: '<p>实现 <code>collect(player_rect, coins)</code></p><p><code>coins</code> 是矩形列表。对每个与玩家相交的金币：从列表删除，并让分数加 10。返回最终分数，原地修改 <code>coins</code>。</p>',
        starter: 'import pygame\n\ndef collect(player_rect, coins):\n    pass\n',
        tests: String.raw`player = pygame.Rect(0, 0, 20, 20)
coins = [pygame.Rect(10, 0, 10, 10), pygame.Rect(50, 0, 10, 10), pygame.Rect(15, 15, 5, 5)]
score = collect(player, coins)
assert score == 20, f"得分不对：{score}"
assert len(coins) == 1 and coins[0].x == 50, f"剩余金币不对：{coins}"
print("检查点通过")`,
        hint: '用 <code>for coin in list(coins):</code> 遍历副本，命中就 <code>coins.remove(coin)</code> 并累加。',
        solution: String.raw`import pygame

def collect(player_rect, coins):
    score = 0
    for coin in list(coins):
        if player_rect.colliderect(coin):
            coins.remove(coin)
            score += 10
    return score`
      },
      {
        id: 'pg09-t2', title: '统计重叠数量', mode: 'tests',
        prompt: '<p>实现 <code>overlap_count(player_rect, coins)</code></p><p>返回与玩家矩形相交的金币数量，但不删除金币，也不加分。</p>',
        starter: 'import pygame\n\ndef overlap_count(player_rect, coins):\n    pass\n',
        tests: String.raw`p = pygame.Rect(0, 0, 20, 20)
c = [pygame.Rect(5, 5, 5, 5), pygame.Rect(19, 0, 10, 10), pygame.Rect(50, 50, 5, 5)]
assert overlap_count(p, c) == 2
assert len(c) == 3
assert overlap_count(p, []) == 0
print("检查点通过")`,
        hint: '用生成器或循环累加 <code>player_rect.colliderect(coin)</code> 的布尔值。',
        solution: String.raw`import pygame

def overlap_count(player_rect, coins):
    return sum(1 for coin in coins if player_rect.colliderect(coin))`
      }
    ]
  },

  {
    id: 'pg10', num: 'Pygame 10', title: '动画：正弦、缓动与计时', type: 'read', minutes: 45,
    packages: ['pygame-ce'],
    desc: '用时间函数做上下浮动、缩放脉冲和淡入淡出，不依赖帧数。',
    intro: '动画的本质是「随时间变化的属性」。用 <code>sin</code>、线性插值和缓动函数，比手写一堆 if 更好调。',
    sections: [
      {
        h: '正弦浮动',
        p: [
          '<code>math.sin(t)</code> 在 -1 到 1 之间周期变化。乘以振幅得到像素偏移，再加上基准位置，就是上下浮动。',
          '角速度控制快慢：<code>sin(t * speed)</code>。speed 越大，周期越短。用时间而不是帧数，换帧率时动画速度不变。',
        ],
        code: [{
          cap: '正弦偏移', run: true,
          code: String.raw`import math

def bob(t, amp=8, speed=3):
    return math.sin(t * speed) * amp

print(round(bob(0), 3))
print(round(bob(math.pi / 18), 3))
print(round(bob(math.pi / 6), 3))`,
          out: '0.0\n4.0\n8.0'
        }],
        tip: '给每个对象加一个相位偏移（如 <code>sin(t * speed + i)</code>），可以让一组金币不同步浮动，画面更自然。'
      },
      {
        h: '线性插值与缓动',
        p: [
          '从 A 到 B 的线性插值：<code>a + (b - a) * t</code>，t 从 0 到 1。它是所有动画的基础。',
          '缓动函数改变 t 的曲线：<code>t*t</code> 先慢后快，<code>1-(1-t)**2</code> 先快后慢。UI 弹出、镜头移动常用缓动。',
        ],
        code: [{
          cap: '缓动插值', run: true,
          code: String.raw`def lerp(a, b, t):
    return a + (b - a) * t

def ease_out(t):
    return 1 - (1 - t) ** 2

print(lerp(0, 100, 0.5))
print(round(ease_out(0.5), 3))
print(lerp(0, 100, ease_out(0.5)))`,
          out: '50.0\n0.75\n75.0'
        }],
        warn: '动画时间要用「游戏内累计时间」，不要直接用 <code>time.time()</code> 的绝对时间，否则暂停后动画会跳变。'
      }
    ],
    tasks: [
      {
        id: 'pg10-t1', title: '正弦浮动偏移', mode: 'tests',
        prompt: '<p>实现 <code>bob_offset(t, amplitude=8, speed=3)</code></p><p>返回 <code>sin(t * speed) * amplitude</code>。判分会检查 0、π/6、π/2 三个时间点。</p>',
        starter: 'import math\n\ndef bob_offset(t, amplitude=8, speed=3):\n    pass\n',
        tests: String.raw`import math
assert abs(bob_offset(0) - 0) < 1e-9
assert abs(bob_offset(math.pi / 18) - 4) < 1e-9
assert abs(bob_offset(math.pi / 6) - 8) < 1e-9
assert abs(bob_offset(0, 10, 1) - 0) < 1e-9
print("检查点通过")`,
        hint: '直接返回 <code>math.sin(t * speed) * amplitude</code>。',
        solution: String.raw`import math

def bob_offset(t, amplitude=8, speed=3):
    return math.sin(t * speed) * amplitude`
      },
      {
        id: 'pg10-t2', title: '脉冲缩放', mode: 'tests',
        prompt: '<p>实现 <code>pulse_scale(t, period=2)</code></p><p>返回 0.8 到 1.2 之间的缩放值，按余弦周期变化：<code>1 + 0.2 * cos(2π * t / period)</code>。</p>',
        starter: 'import math\n\ndef pulse_scale(t, period=2):\n    pass\n',
        tests: String.raw`import math
assert abs(pulse_scale(0) - 1.2) < 1e-9, f"t=0 应为 1.2：{pulse_scale(0)}"
assert abs(pulse_scale(1) - 0.8) < 1e-9, f"半周期应为 0.8：{pulse_scale(1)}"
assert abs(pulse_scale(2) - 1.2) < 1e-9, f"整周期应回到 1.2：{pulse_scale(2)}"
print("检查点通过")`,
        hint: '用 <code>math.cos(2 * math.pi * t / period)</code>，再乘 0.2 加 1。',
        solution: String.raw`import math

def pulse_scale(t, period=2):
    return 1 + 0.2 * math.cos(2 * math.pi * t / period)`
      }
    ]
  },

  {
    id: 'pg11', num: 'Pygame 11', title: '瓦片地图与关卡碰撞', type: 'read', minutes: 50,
    packages: ['pygame-ce'],
    desc: '用二维网格表示关卡，把字符地图转成可碰撞的墙和可通行区域。',
    intro: '平台游戏的关卡通常是一张字符网格：<code>#</code> 是墙，<code>.</code> 是路，<code>P</code> 是出生点。先在网格层面判断能不能走，再谈贴图。',
    sections: [
      {
        h: '字符地图与坐标换算',
        p: [
          '二维列表的 <code>grid[row][col]</code> 中，row 是 y，col 是 x。屏幕坐标是 <code>(col * tile, row * tile)</code>。',
          '越界要当成墙处理，否则角色会走出地图并触发 <code>IndexError</code>。写一个 <code>walkable</code> 函数统一判断。',
        ],
        code: [{
          cap: '读取瓦片', run: true,
          code: String.raw`grid = [
    "####",
    "#.P#",
    "#..#",
    "####",
]
print(grid[1][2])
print(len(grid), len(grid[0]))
print(grid[5] if 5 < len(grid) else "OUT")`,
          out: 'P\n4 4\nOUT'
        }],
        tip: '字符地图适合手工编辑；运行时再转成整数或瓦片对象，避免每帧解析字符串。'
      },
      {
        h: '网格移动与碰撞',
        p: [
          '把角色位置转成格子坐标：<code>col = x // tile</code>、<code>row = y // tile</code>。移动前检查目标格是否可走。',
          '更精细的平台游戏会用矩形碰撞而不是整格判断；但网格版足够做回合制、推箱子和迷宫。',
        ],
        code: [{
          cap: '网格移动', run: true,
          code: String.raw`grid = ["####", "#..#", "#..#", "####"]

def walkable(grid, x, y):
    return 0 <= y < len(grid) and 0 <= x < len(grid[0]) and grid[y][x] != "#"

print(walkable(grid, 1, 1))
print(walkable(grid, 0, 1))
print(walkable(grid, 1, 0))`,
          out: 'True\nFalse\nFalse'
        }],
        warn: '字符地图的行长度必须一致。混入全角空格或制表符会让索引错位，建议加载时校验每一行长度。'
      }
    ],
    tasks: [
      {
        id: 'pg11-t1', title: '判断格子是否可走', mode: 'tests',
        prompt: '<p>实现 <code>walkable(grid, x, y)</code></p><p><code>grid</code> 是等长字符串列表，<code>#</code> 是墙。越界或墙返回 False，其余返回 True。</p>',
        starter: 'def walkable(grid, x, y):\n    pass\n',
        tests: String.raw`g = ["####", "#.P#", "#..#", "####"]
assert walkable(g, 1, 1) is True
assert walkable(g, 2, 1) is True
assert walkable(g, 0, 1) is False
assert walkable(g, 1, 0) is False
assert walkable(g, -1, 1) is False
assert walkable(g, 1, 4) is False
print("检查点通过")`,
        hint: '先判断 <code>0 &lt;= y &lt; len(grid)</code> 和 <code>0 &lt;= x &lt; len(grid[0])</code>，再判断字符是否不是 <code>#</code>。',
        solution: String.raw`def walkable(grid, x, y):
    return (0 <= y < len(grid)
            and 0 <= x < len(grid[0])
            and grid[y][x] != "#")`
      },
      {
        id: 'pg11-t2', title: '在网格上走一步', mode: 'tests',
        prompt: '<p>实现 <code>move_on_grid(pos, direction, grid)</code></p><p><code>pos</code> 是 <code>(x, y)</code> 格子坐标，<code>direction</code> 是 <code>"up"/"down"/"left"/"right"</code>。如果目标格可走，返回新坐标；否则返回原坐标。</p>',
        starter: 'def move_on_grid(pos, direction, grid):\n    pass\n',
        tests: String.raw`g = ["####", "#..#", "#..#", "####"]
assert move_on_grid((1, 1), "right", g) == (2, 1)
assert move_on_grid((1, 1), "up", g) == (1, 1)
assert move_on_grid((2, 2), "left", g) == (1, 2)
assert move_on_grid((1, 1), "down", g) == (1, 2)
print("检查点通过")`,
        hint: '用字典把方向映射成 (dx, dy)，算出目标后调用 <code>walkable</code>；不可走就返回原坐标。',
        solution: String.raw`def walkable(grid, x, y):
    return (0 <= y < len(grid)
            and 0 <= x < len(grid[0])
            and grid[y][x] != "#")

def move_on_grid(pos, direction, grid):
    delta = {"up": (0, -1), "down": (0, 1), "left": (-1, 0), "right": (1, 0)}
    dx, dy = delta[direction]
    nx, ny = pos[0] + dx, pos[1] + dy
    return (nx, ny) if walkable(grid, nx, ny) else pos`
      }
    ]
  },

  {
    id: 'pg12', num: 'Pygame 12', title: '综合项目：接金币小游戏', type: 'read', minutes: 60,
    packages: ['pygame-ce'],
    desc: '把玩家、金币、计分、计时和重开组装成一台完整的状态机。',
    intro: '最后一个项目不追求画面华丽，而是把前面十一节接起来：一个能移动、能拾取、会结束、能重开的完整游戏循环。',
    sections: [
      {
        h: '游戏状态：playing / over',
        p: [
          '用布尔值 <code>over</code> 表示是否结束，比到处判断分数更清楚。结束时停止更新玩家和金币，只保留重开入口。',
          '计时器累计 <code>dt</code>；达到 30 秒就结束。分数、时间、玩家位置都属于「一局状态」，重开时整体重置。',
        ],
        code: [{
          cap: '状态推进', run: true,
          code: String.raw`class Game:
    def __init__(self):
        self.score = 0
        self.time = 0
        self.over = False

    def update(self, dt):
        if self.over:
            return
        self.time += dt
        if self.time >= 30:
            self.over = True

g = Game()
g.update(10)
g.update(20)
print(g.score, round(g.time, 1), g.over)`,
          out: '0 30 True'
        }],
        tip: '把「一局」封装成类，测试时不需要窗口，直接调用 <code>update</code> 就能验证规则。'
      },
      {
        h: '重开与随机生成',
        p: [
          '重开不是重新加载页面，而是把状态恢复到初始值：分数归零、时间归零、玩家回到出生点、金币重新生成。',
          '随机生成用 <code>random.Random(seed)</code>，同一个种子得到同一串位置，测试可复现。不要直接用全局 <code>random</code>，否则每次结果不同。',
        ],
        code: [{
          cap: '可复现的随机位置', run: true,
          code: String.raw`import random

def spawn(width, count, seed):
    rng = random.Random(seed)
    return [(rng.randint(20, width - 20), rng.randint(20, 120)) for _ in range(count)]

print(spawn(200, 3, 7) == spawn(200, 3, 7))
print(len(spawn(200, 5, 1)))`,
          out: 'True\n5'
        }],
        warn: '在游戏循环里频繁创建 <code>Random</code> 实例会重复同一串随机数；一个游戏会话只建一个随机源。'
      }
    ],
    tasks: [
      {
        id: 'pg12-t1', title: '实现一局游戏状态机', mode: 'tests',
        prompt: '<p>实现 <code>Game(width, height)</code>：</p><ul><li><code>player</code> 为 30×30 的 Rect，底部居中，离底边 20 像素；</li><li><code>coins</code> 为空列表，<code>score=0</code>，<code>time=0</code>，<code>over=False</code>；</li><li><code>update(dt, keys)</code> 按 200 像素/秒移动玩家，夹在画面内；与金币相交时删除金币并加 10 分；累计时间，达到 30 秒时 <code>over=True</code>；</li><li><code>restart()</code> 重置分数、时间、结束状态和玩家位置。</li></ul><p>为简化，金币用 <code>pygame.Rect</code> 列表表示。</p>',
        starter: 'import pygame\n\nclass Game:\n    def __init__(self, width, height):\n        pass\n\n    def update(self, dt, keys):\n        pass\n\n    def restart(self):\n        pass\n',
        tests: String.raw`g = Game(300, 200)
assert g.player.size == (30, 30)
assert g.player.centerx == 150 and g.player.bottom == 180
assert g.coins == [] and g.score == 0 and g.time == 0 and g.over is False
g.coins = [pygame.Rect(100, 100, 12, 12)]
g.player.topleft = (100, 100)
g.update(0.1, set())
assert g.score == 10 and len(g.coins) == 0, f"拾取失败：{g.score}, {len(g.coins)}"
assert g.player.x == 100
g.update(30, set())
assert g.over is True and g.time >= 30
g.restart()
assert g.score == 0 and g.time == 0 and g.over is False and g.player.centerx == 150
print("检查点通过")`,
        hint: '构造时保存 <code>width/height</code>；<code>update</code> 里用 <code>key_vector</code> 或自己算方向，乘 200 和 dt；最后统一夹取与碰撞。',
        solution: String.raw`import pygame

class Game:
    def __init__(self, width, height):
        self.width = width
        self.height = height
        self.reset()

    def reset(self):
        self.player = pygame.Rect(0, 0, 30, 30)
        self.player.centerx = self.width // 2
        self.player.bottom = self.height - 20
        self.coins = []
        self.score = 0
        self.time = 0
        self.over = False

    def update(self, dt, keys):
        if self.over:
            return
        dx = (1 if pygame.K_RIGHT in keys else 0) - (1 if pygame.K_LEFT in keys else 0)
        dy = (1 if pygame.K_DOWN in keys else 0) - (1 if pygame.K_UP in keys else 0)
        self.player.move_ip(dx * 200 * dt, dy * 200 * dt)
        self.player.clamp_ip(pygame.Rect(0, 0, self.width, self.height))
        for coin in list(self.coins):
            if self.player.colliderect(coin):
                self.coins.remove(coin)
                self.score += 10
        self.time += dt
        if self.time >= 30:
            self.over = True

    def restart(self):
        self.reset()`
      },
      {
        id: 'pg12-t2', title: '可复现的金币刷新', mode: 'tests',
        prompt: '<p>实现 <code>spawn_coins(width, count, seed)</code>：返回 <code>pygame.Rect</code> 列表，每个金币 12×12，中心 x 在 20 到 width-20 之间，y 在 20 到 120 之间。使用 <code>random.Random(seed)</code>，同样参数必须得到同样结果。</p>',
        starter: 'import random\nimport pygame\n\ndef spawn_coins(width, count, seed):\n    pass\n',
        tests: String.raw`a = spawn_coins(200, 5, 7)
b = spawn_coins(200, 5, 7)
c = spawn_coins(200, 5, 8)
assert len(a) == 5 and all(isinstance(r, pygame.Rect) for r in a)
assert [r.center for r in a] == [r.center for r in b], "同种子结果应一致"
assert [r.center for r in a] != [r.center for r in c], "不同种子应有差异"
assert all(20 <= r.centerx <= 180 and 20 <= r.centery <= 120 for r in a)
print("检查点通过")`,
        hint: '<code>rng = random.Random(seed)</code>，然后 <code>rng.randint(20, width - 20)</code>、<code>rng.randint(20, 120)</code> 生成中心坐标。',
        solution: String.raw`import random
import pygame

def spawn_coins(width, count, seed):
    rng = random.Random(seed)
    coins = []
    for _ in range(count):
        cx = rng.randint(20, width - 20)
        cy = rng.randint(20, 120)
        coins.append(pygame.Rect(0, 0, 12, 12).move(cx - 6, cy - 6))
    return coins`
      }
    ]
  }
];
