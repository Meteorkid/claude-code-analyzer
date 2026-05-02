"""Claude Code 源码分析 - Flask 后端 API"""

import json
import os
from pathlib import Path
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

DATA_DIR = Path(__file__).parent / "data"


def load_json(filename: str):
    """加载 JSON 数据文件"""
    filepath = DATA_DIR / filename
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {"error": f"数据文件 {filename} 不存在"}
    except json.JSONDecodeError as e:
        return {"error": f"数据文件 {filename} 格式错误: {e}"}


@app.route("/api/overview")
def get_overview():
    """获取项目概览数据"""
    return jsonify(load_json("overview.json"))


@app.route("/api/architecture")
def get_architecture():
    """获取架构图数据（节点和边）"""
    return jsonify(load_json("architecture.json"))


@app.route("/api/modules")
def get_modules():
    """获取所有核心模块列表"""
    modules = load_json("modules.json")
    # 返回简要列表（不含详细内容）
    summary = [
        {
            "id": m["id"],
            "name": m["name"],
            "subtitle": m["subtitle"],
            "icon": m["icon"],
            "category": m["category"],
            "overview": m["overview"],
        }
        for m in modules
    ]
    return jsonify(summary)


@app.route("/api/modules/<module_id>")
def get_module_detail(module_id: str):
    """获取单个模块的详细信息"""
    modules = load_json("modules.json")
    for m in modules:
        if m["id"] == module_id:
            return jsonify(m)
    return jsonify({"error": "Module not found"}), 404


@app.route("/api/flows")
def get_flows():
    """获取所有关键流程图"""
    return jsonify(load_json("flows.json"))


@app.route("/api/flows/<flow_id>")
def get_flow_detail(flow_id: str):
    """获取单个流程图详情"""
    flows = load_json("flows.json")
    for f in flows:
        if f["id"] == flow_id:
            return jsonify(f)
    return jsonify({"error": "Flow not found"}), 404


@app.route("/api/tree")
def get_source_tree():
    """获取源码目录结构"""
    return jsonify(load_json("tree.json"))


@app.route("/api/prompts")
def get_prompts():
    """获取提示词分析数据"""
    return jsonify(load_json("prompts.json"))


@app.route("/api/memory")
def get_memory():
    """获取 Memory 系统分析数据"""
    return jsonify(load_json("memory.json"))


@app.route("/api/context")
def get_context():
    """获取上下文管理深度分析数据"""
    return jsonify(load_json("context.json"))


@app.route("/api/search")
def search():
    """全站搜索"""
    query = request.args.get("q", "").lower().strip()
    if not query:
        return jsonify([])

    results = []

    # 搜索模块
    modules = load_json("modules.json")
    for m in modules:
        score = 0
        if query in m["name"].lower():
            score += 10
        if query in m["subtitle"].lower():
            score += 5
        if query in m["overview"].lower():
            score += 3
        if query in m.get("category", "").lower():
            score += 5

        # 搜索模块详细内容
        for key_file in m.get("keyFiles", []):
            if query in key_file["description"].lower():
                score += 2

        for decision in m.get("designDecisions", []):
            if query in decision["title"].lower() or query in decision["description"].lower():
                score += 2

        if score > 0:
            results.append({
                "type": "module",
                "id": m["id"],
                "title": m["name"],
                "subtitle": m["subtitle"],
                "category": m["category"],
                "score": score,
            })

    # 搜索架构节点
    arch = load_json("architecture.json")
    for node in arch["nodes"]:
        score = 0
        if query in node["label"].lower():
            score += 10
        if query in node["description"].lower():
            score += 5
        if query in node.get("details", "").lower():
            score += 3

        if score > 0:
            results.append({
                "type": "architecture",
                "id": node["id"],
                "title": node["label"],
                "subtitle": node["description"],
                "category": node.get("category", ""),
                "score": score,
            })

    # 搜索流程
    flows = load_json("flows.json")
    for flow in flows:
        score = 0
        if query in flow["name"].lower():
            score += 10
        if query in flow["description"].lower():
            score += 5

        for step in flow["steps"]:
            if query in step["label"].lower() or query in step["description"].lower():
                score += 2

        if score > 0:
            results.append({
                "type": "flow",
                "id": flow["id"],
                "title": flow["name"],
                "subtitle": flow["description"],
                "category": "流程",
                "score": score,
            })

    # 搜索源码目录
    def search_tree(node, path=""):
        current_path = f"{path}/{node['name']}" if path else node["name"]
        score = 0
        if query in node["name"].lower():
            score += 8
        if query in node.get("description", "").lower():
            score += 5

        if score > 0:
            results.append({
                "type": "source",
                "id": current_path,
                "title": current_path,
                "subtitle": node.get("description", ""),
                "category": node["type"],
                "score": score,
            })

        for child in node.get("children", []):
            search_tree(child, current_path)

    tree = load_json("tree.json")
    search_tree(tree)

    # 搜索概览
    overview = load_json("overview.json")
    if not overview.get("error"):
        score = 0
        if query in overview.get("tagline", "").lower():
            score += 10
        if query in overview.get("description", "").lower():
            score += 5
        for metric in overview.get("metrics", []):
            if query in metric["label"].lower() or query in metric["value"].lower():
                score += 3
        for hl in overview.get("highlights", []):
            if query in hl["title"].lower() or query in hl["description"].lower():
                score += 3
        if score > 0:
            results.append({
                "type": "overview",
                "id": "overview",
                "title": "项目概览",
                "subtitle": overview.get("tagline", ""),
                "category": "概览",
                "score": score,
            })

    # 搜索提示词分析
    prompts = load_json("prompts.json")
    for layer in prompts.get("promptLayers", []):
        score = 0
        if query in layer["name"].lower():
            score += 10
        if query in layer["description"].lower():
            score += 5
        for section in layer.get("content", {}).get("sections", []):
            if query in section["title"].lower() or query in section.get("purpose", "").lower():
                score += 3
        if score > 0:
            results.append({
                "type": "prompt",
                "id": layer["id"],
                "title": layer["name"],
                "subtitle": layer["description"],
                "category": "提示词",
                "score": score,
            })

    for pattern in prompts.get("promptPatterns", []):
        score = 0
        if query in pattern["name"].lower():
            score += 10
        if query in pattern["description"].lower():
            score += 5
        if query in pattern.get("category", "").lower():
            score += 5
        if score > 0:
            results.append({
                "type": "prompt",
                "id": pattern["id"],
                "title": pattern["name"],
                "subtitle": pattern["description"],
                "category": pattern.get("category", "提示词"),
                "score": score,
            })

    for tool_prompt in prompts.get("toolPromptDesign", []):
        score = 0
        if query in tool_prompt["tool"].lower():
            score += 10
        if query in tool_prompt["description"].lower():
            score += 5
        if score > 0:
            results.append({
                "type": "prompt",
                "id": f"tool-{tool_prompt['tool'].lower()}",
                "title": f"{tool_prompt['tool']} 工具 Prompt",
                "subtitle": tool_prompt["description"],
                "category": "工具提示词",
                "score": score,
            })

    # Prompts 子系统：缓存策略
    caching_strategy = prompts.get("cachingStrategy", {})
    if not caching_strategy.get("error"):
        score = 0
        if query in caching_strategy.get("title", "").lower():
            score += 10
        if query in caching_strategy.get("description", "").lower():
            score += 5
        for layer in caching_strategy.get("layers", []):
            if query in layer.get("name", "").lower() or query in layer.get("content", "").lower():
                score += 3
        if score > 0:
            results.append({
                "type": "prompt",
                "id": "caching-strategy",
                "title": caching_strategy.get("title", "缓存策略"),
                "subtitle": caching_strategy.get("description", ""),
                "category": "缓存策略",
                "score": score,
            })

    # Prompts 子系统：权限 Prompt 设计
    perm_prompt = prompts.get("permissionPromptDesign", {})
    if not perm_prompt.get("error"):
        score = 0
        if query in perm_prompt.get("title", "").lower():
            score += 10
        if query in perm_prompt.get("description", "").lower():
            score += 5
        for pattern in perm_prompt.get("patterns", []):
            if query in pattern.get("pattern", "").lower() or query in pattern.get("description", "").lower():
                score += 3
        if score > 0:
            results.append({
                "type": "prompt",
                "id": "permission-prompt-design",
                "title": perm_prompt.get("title", "权限 Prompt 设计"),
                "subtitle": perm_prompt.get("description", ""),
                "category": "权限",
                "score": score,
            })

    # Prompts 子系统：子代理 Prompt 设计
    sub_agent_prompt = prompts.get("subAgentPromptDesign", {})
    if not sub_agent_prompt.get("error"):
        score = 0
        if query in sub_agent_prompt.get("title", "").lower():
            score += 10
        if query in sub_agent_prompt.get("description", "").lower():
            score += 5
        for pattern in sub_agent_prompt.get("patterns", []):
            if query in pattern.get("agentType", "").lower() or query in pattern.get("promptStrategy", "").lower():
                score += 3
        if score > 0:
            results.append({
                "type": "prompt",
                "id": "sub-agent-prompt-design",
                "title": sub_agent_prompt.get("title", "子代理 Prompt 设计"),
                "subtitle": sub_agent_prompt.get("description", ""),
                "category": "子代理",
                "score": score,
            })

    # 搜索 Memory 系统
    memory = load_json("memory.json")
    for layer in memory.get("memoryLayers", []):
        score = 0
        if query in layer["name"].lower():
            score += 10
        if query in layer["description"].lower():
            score += 5
        if score > 0:
            results.append({
                "type": "memory",
                "id": layer["id"],
                "title": layer["name"],
                "subtitle": layer["description"],
                "category": "记忆层次",
                "score": score,
            })

    for mem_type in memory.get("memoryTypes", []):
        score = 0
        if query in mem_type["name"].lower():
            score += 10
        if query in mem_type["description"].lower():
            score += 5
        if query in mem_type["type"].lower():
            score += 8
        if score > 0:
            results.append({
                "type": "memory",
                "id": f"type-{mem_type['type']}",
                "title": mem_type["name"],
                "subtitle": mem_type["description"],
                "category": "记忆类型",
                "score": score,
            })

    for pattern in memory.get("memoryPatterns", []):
        score = 0
        if query in pattern["name"].lower():
            score += 10
        if query in pattern["description"].lower():
            score += 5
        if score > 0:
            results.append({
                "type": "memory",
                "id": pattern["id"],
                "title": pattern["name"],
                "subtitle": pattern["description"],
                "category": "记忆模式",
                "score": score,
            })

    # Memory 子系统：CLAUDE.md 系统
    claude_md = memory.get("claudeMdSystem", {})
    if not claude_md.get("error"):
        score = 0
        if query in claude_md.get("title", "").lower():
            score += 10
        if query in claude_md.get("description", "").lower():
            score += 5
        if query in claude_md.get("loadingStrategy", "").lower():
            score += 3
        for bp in claude_md.get("bestPractices", []):
            if query in bp.lower():
                score += 2
        for level in claude_md.get("hierarchy", []):
            if query in level.get("path", "").lower() or query in level.get("description", "").lower():
                score += 2
        if score > 0:
            results.append({
                "type": "memory",
                "id": "claude-md-system",
                "title": claude_md.get("title", "CLAUDE.md 系统"),
                "subtitle": claude_md.get("description", ""),
                "category": "CLAUDE.md",
                "score": score,
            })

    # Memory 子系统：Settings 系统
    settings = memory.get("settingsSystem", {})
    if not settings.get("error"):
        score = 0
        if query in settings.get("title", "").lower():
            score += 10
        if query in settings.get("description", "").lower():
            score += 5
        for cfg in settings.get("configs", []):
            if query in cfg.get("file", "").lower() or query in cfg.get("content", "").lower():
                score += 3
        if score > 0:
            results.append({
                "type": "memory",
                "id": "settings-system",
                "title": settings.get("title", "Settings 系统"),
                "subtitle": settings.get("description", ""),
                "category": "配置",
                "score": score,
            })

    # Memory 子系统：上下文管理
    ctx_mgmt = memory.get("contextManagement", {})
    if not ctx_mgmt.get("error"):
        score = 0
        if query in ctx_mgmt.get("title", "").lower():
            score += 10
        if query in ctx_mgmt.get("description", "").lower():
            score += 5
        for strategy in ctx_mgmt.get("strategies", []):
            if query in strategy.get("name", "").lower() or query in strategy.get("description", "").lower():
                score += 3
        if score > 0:
            results.append({
                "type": "memory",
                "id": "memory-context-mgmt",
                "title": ctx_mgmt.get("title", "上下文管理"),
                "subtitle": ctx_mgmt.get("description", ""),
                "category": "上下文管理",
                "score": score,
            })

    # 搜索上下文管理
    ctx = load_json("context.json")
    for zone in ctx.get("contextArchitecture", {}).get("zones", []):
        score = 0
        if query in zone["name"].lower():
            score += 10
        if query in zone["content"].lower():
            score += 5
        if score > 0:
            results.append({
                "type": "context",
                "id": zone["name"].lower().replace(" ", "-"),
                "title": zone["name"],
                "subtitle": zone["content"],
                "category": "上下文区域",
                "score": score,
            })

    for strategy in ctx.get("compressionStrategies", {}).get("strategies", []):
        score = 0
        if query in strategy["name"].lower():
            score += 10
        if query in strategy["description"].lower():
            score += 5
        if score > 0:
            results.append({
                "type": "context",
                "id": strategy["name"].lower().replace(" ", "-"),
                "title": strategy["name"],
                "subtitle": strategy["description"],
                "category": "压缩策略",
                "score": score,
            })

    for topic in ctx.get("advancedTopics", []):
        score = 0
        if query in topic["title"].lower():
            score += 10
        if query in topic["description"].lower():
            score += 5
        if score > 0:
            results.append({
                "type": "context",
                "id": topic["title"].lower().replace(" ", "-"),
                "title": topic["title"],
                "subtitle": topic["description"],
                "category": "高级主题",
                "score": score,
            })

    # Context 子系统：Prompt Caching
    caching = ctx.get("promptCaching", {})
    if not caching.get("error"):
        score = 0
        if query in caching.get("title", "").lower():
            score += 10
        if query in caching.get("description", "").lower():
            score += 5
        for step in caching.get("howItWorks", []):
            if query in step.get("step", "").lower() or query in step.get("description", "").lower():
                score += 3
        if score > 0:
            results.append({
                "type": "context",
                "id": "prompt-caching",
                "title": caching.get("title", "Prompt Caching"),
                "subtitle": caching.get("description", ""),
                "category": "缓存",
                "score": score,
            })

    # Context 子系统：系统提示词结构
    prompt_struct = ctx.get("systemPromptStructure", {})
    if not prompt_struct.get("error"):
        score = 0
        if query in prompt_struct.get("title", "").lower():
            score += 10
        if query in prompt_struct.get("description", "").lower():
            score += 5
        for section in prompt_struct.get("sections", []):
            if query in section.get("name", "").lower() or query in section.get("description", "").lower():
                score += 3
        if score > 0:
            results.append({
                "type": "context",
                "id": "system-prompt-structure",
                "title": prompt_struct.get("title", "系统提示词结构"),
                "subtitle": prompt_struct.get("description", ""),
                "category": "提示词",
                "score": score,
            })

    # 按分数排序
    results.sort(key=lambda x: x["score"], reverse=True)
    return jsonify(results[:20])


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
