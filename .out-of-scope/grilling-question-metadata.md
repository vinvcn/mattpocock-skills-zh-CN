# Grilling 问题上的元数据

Grilling 的问题只包含一个标题、一段正文和一个推荐答案，没有别的。要求给每个问题标注它的影响、范围、可逆性、优先级，或 agent 对自己推荐答案的把握程度（无论是图标、标签还是分数），都不在范围内。

## 为什么这不在范围内

一轮就是一份简短的、供你阅读和回答的决定清单。每个问题都带元数据，会让每一轮更长，还多出一样需要权衡的东西；而 agent 对影响或把握程度的自我估计，并不比它的推荐答案更可靠。如果某个决定更重要，问题的正文才是说明原因的地方。

当你希望某一轮按重要程度排序时，直接提出："which of these are hard to undo?" 或 "how sure are you?" 就能在那次 session 里得到答案；在你的 `CLAUDE.md` / `AGENTS.md` 里写一行，则可以让它长期生效。

## Prior requests

- #1386: "grilling: every question looks equally important, so the high-stakes ones are hard to spot"
- #1430: "grilling: rounds don't show which decisions are high-impact or how sure the recommendation is"
