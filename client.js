/**
 * four-modes Client half: a compact mode chip in the composer tool row that
 * shows the session's current agent preset and switches it through the Host
 * `/mode` command. The current value is read from the wired `agentPreset`
 * Session projection, so it updates after every successful switch. Each menu
 * option shows the preset name plus a one-line description of what that mode
 * provides.
 */
window.__ModuleLoader__.load({
  id: 'dsh-four-switch-modes',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'four-modes';
    const MODES = ['standard', 'ptc', 'minimal', 'cordis'];

    const en = {
      label: 'Mode',
      standard: 'Standard',
      standardDesc: 'The everyday default—it can do just about anything. File editing, running commands, web search, planning—nothing is missing. It suits the vast majority of ordinary tasks.',
      ptc: 'PTC',
      ptcDesc: 'On top of the “all-in-one toolbox,” it adds the ability to “write a program to do the work in batches.” What used to take five back-and-forth exchanges can be written as a single piece of code and run all at once. It is especially good for repetitive batch-processing tasks such as filtering, organizing, and summarizing large amounts of data.',
      minimal: 'Minimal',
      minimalDesc: 'The AI is given only a command line and a text editor—nothing else. It is not designed for everyday work, but for “bare-metal testing” of a model’s most basic capabilities. It is essentially a ruler for measuring a model’s raw level.',
      cordis: 'Creator',
      cordisDesc: 'On top of the “all-in-one toolbox,” if the AI finds it lacks some tool, it can build one on the spot, install it, and keep working. For example, if you say, “Make me a Pomodoro timer plugin,” it writes the code, installs it, verifies it, and finally puts a working window in front of you.',
    };
    const zh = {
      label: '模式',
      standard: '标准',
      standardDesc: '日常首选，什么都能干。文件编辑、跑命令、搜网页、做计划，一个不落，适合绝大多数普通任务。',
      ptc: 'PTC',
      ptcDesc: '在“全能工具箱”基础上，多了一个“写程序批量干活”的本事。原来需要来回沟通五次的操作，它能写成一段代码一次性跑完，特别适合对大量数据做筛选、整理、汇总这类重复性批处理任务。',
      minimal: '极简',
      minimalDesc: '只给 AI 留了一个命令行和一个文本编辑器，别的什么都没有。它不是为了日常干活设计的，而是用来“裸测”一个 AI 模型最基础的能力到底怎么样，相当于一把衡量模型原始水平的尺子。',
      cordis: '创造',
      cordisDesc: '在“全能工具箱”基础上，AI 发现自己缺什么工具，能当场自己造一个出来，装上去继续干活。比如你跟它说“帮我做一个番茄钟插件”，它自己写代码、安装、验证，最后把一个能用的窗口放到你面前。',
    };

    function ModeChip(props) {
      const t = props.t;
      const current = props.useProjection('agentPreset');
      const [open, setOpen] = React.useState(false);
      const [busy, setBusy] = React.useState(false);
      const [error, setError] = React.useState(null);

      const pick = (id) => {
        setOpen(false);
        if (busy || id === current) return;
        setBusy(true);
        setError(null);
        Promise.resolve(props.selectMode(id)).then((result) => {
          setBusy(false);
          if (result && result.ok === false) {
            setError(result.error && result.error.message ? result.error.message : 'failed');
          } else if (result && result.ok === true && result.value === undefined) {
            setError('unknown command: /mode');
          } else if (result && result.ok === true && result.value
            && result.value.result && result.value.result.kind === 'error') {
            setError(result.value.result.text);
          }
        }, () => { setBusy(false); setError('failed'); });
      };

      const label = current == null ? t('label') : (t(current) || current);

      const buttonStyle = {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        background: 'var(--dsw-alias-bg-layer-1)',
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: 6,
        color: 'var(--dsw-alias-label-primary)',
        fontSize: 12,
        lineHeight: 1,
        padding: '5px 8px',
        cursor: 'pointer',
        fontFamily: 'inherit',
        whiteSpace: 'nowrap',
      };

      const menuStyle = {
        position: 'absolute',
        bottom: '100%',
        left: 0,
        marginBottom: 4,
        minWidth: 260,
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        padding: 4,
        background: 'var(--dsw-alias-bg-overlay)',
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: 8,
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
        zIndex: 30,
      };

      const itemStyle = {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        gap: 1,
        textAlign: 'left',
        border: 'none',
        background: 'transparent',
        padding: '7px 8px',
        borderRadius: 5,
        cursor: 'pointer',
        fontFamily: 'inherit',
      };

      const nameStyle = (mode) => ({
        fontSize: 13,
        lineHeight: 1.3,
        fontWeight: current === mode ? 600 : 500,
        color: current === mode ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-label-primary)',
      });

      const descStyle = {
        fontSize: 11,
        lineHeight: 1.4,
        color: 'var(--dsw-alias-label-secondary)',
      };

      return h('span', { style: { position: 'relative', display: 'inline-flex' } },
        h('button', {
          type: 'button',
          onClick: () => setOpen(value => !value),
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          disabled: busy,
          title: error == null ? t('label') : error,
          style: buttonStyle,
        },
          label,
          h('span', { 'aria-hidden': true, style: { fontSize: 9 } }, '▾'),
        ),
        open && h('div', { role: 'menu', style: menuStyle },
          MODES.map(mode => h('button', {
            key: mode,
            type: 'button',
            role: 'menuitemradio',
            'aria-checked': current === mode,
            onClick: () => pick(mode),
            style: itemStyle,
          },
            h('span', { style: nameStyle(mode) }, t(mode)),
            h('span', { style: descStyle }, t(mode + 'Desc')),
          )),
        ),
      );
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.commands'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, 'en', en), 'four-modes: en dictionary');
        ctx.effect(() => ctx.locale.register(NS, 'zh', zh), 'four-modes: zh dictionary');

        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: 'four-modes',
          order: 0,
          locale: NS,
          inject: (sessionId) => ({
            selectMode: (id) => ctx.remote.commands.execute(sessionId, '/mode ' + id, []),
          }),
        }, ModeChip));
      },
    };
  },
});
