"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MiaoScriptPackageManager = void 0;
var tslib_1 = require("tslib");
var api_1 = require("@ccms/api");
var i18n_1 = require("@ccms/i18n");
var container_1 = require("@ccms/container");
var plugin_1 = require("@ccms/plugin");
var fs = require("@ccms/common/dist/fs");
var reflect = require("@ccms/common/dist/reflect");
var http_1 = require("@ccms/common/dist/http");
var help = [
    '§6========= §6[§aMiaoScriptPackageManager§6] 帮助 §aBy §bMiaoWoo §6=========',
    '§6/mspm §ainstall §e<插件名称>  §6-  §3安装仓库插件',
    '§6/mspm §aload §e<插件名称>     §6-  §3安装本地插件',
    '§6/mspm §cunload §e<插件名称>   §6-  §3卸载已安装插件',
    '§6/mspm §areload §e<插件名称>   §6-  §3重载已安装插件(无名称则重载自身)',
    '§6/mspm §cdelete §e<插件名称>   §6-  §3删除已安装插件',
    '§6/mspm §alist [i]            §6-  §3列出仓库插件[已安装的插件]',
    '§6/mspm §aupdate §e[插件名称]   §6-  §3更新插件(无名称则更新源)',
    '§6/mspm §aupgrade §e[插件名称|system]  §6-  §3升级插件/§4框架(§csystem§3)',
    '§6/mspm §arun §e[插件名称] §3<JS代码>        §6-  §3运行JS代码',
    '§6/mspm §aprun  §e<JS代码>        §6-  §3运行JS代码',
    '§6/mspm §adeploy §e<插件名称>   §6-  §3发布插件',
    '§6/mspm §crestart             §6-  §4重启MiaoScript脚本引擎'
];
var langMap = {
    'main.command.not.exists': '§4未知的子命令: §c{command}',
    'main.command.help.tip': '§6请执行 §b/{command} §ahelp §6查看帮助!',
    'main.command.no.permission': '§c你没有此命令的权限!',
    'list.install.header': '§6当前 §bMiaoScript §6已安装下列插件:',
    'list.install.body': "\u00A76\u250C\u63D2\u4EF6\u540D\u79F0: \u00A7b{name}\n\u00A76\u251C\u7248\u672C: \u00A7a{version}\n\u00A76\u251C\u4F5C\u8005: \u00A73{author}\n\u00A76\u2514\u6765\u6E90: \u00A7c{from}",
    'list.header': '§6当前 §bMiaoScriptPackageCenter §6中存在下列插件:',
    'list.body': "\u00A76\u250C\u63D2\u4EF6\u540D\u79F0: \u00A7b{name}\n\u00A76\u251C\u7248\u672C: \u00A7a{version}\n\u00A76\u251C\u4F5C\u8005: \u00A73{author}\n\u00A76\u2514\u66F4\u65B0\u65F6\u95F4: \u00A79{updated_at}",
    'plugin.not.exists': '§6插件 §b{name} §c不存在!',
    'plugin.unload.start': '§c开始卸载 §6插件 §b{name} §6版本 §3{version}!',
    'plugin.unload.finish': '§6插件 §b{name} §6版本 §3{version} §a已卸载!',
    'plugin.reload.start': '§a开始重载 §6插件 §b{name} §6版本 §3{version}!',
    'plugin.reload.finish': '§6插件 §b{name} §6版本 §3{version} §a重载完成!',
    'plugin.name.empty': '§c请输入插件名称!',
    'cloud.update.finish': '§6成功从 §aMiaoScriptPackageCenter §6获取到 §a{length} §6个插件!',
    'cloud.not.exists': '§6当前 §aMiaoScriptPackageCenter §c不存在 §a{name} §c插件!',
    'cloud.update.exists': '§6插件 §b{name} §6版本 §3{old_version} §a发现更新 §3{new_version} §r{changelog}§6!',
    'cloud.update.tip': "\u00A76\u53D1\u73B0\u5B58\u5728 \u00A7b{count}\u4E2A \u00A76\u9700\u8981\u66F4\u65B0\u7684\u63D2\u4EF6 \u8BF7\u4F7F\u7528 \u00A7aupdate \u00A76\u6216 \u00A7cupgrade \u00A76\u547D\u4EE4\u66F4\u65B0!",
    'download.start': '§6开始下载插件: §b{name} §6版本 §3{version}',
    'download.url': '§6插件下载地址: §b{url}',
    'download.finish': '§6插件 §b{name} §6版本 §3{version} §a下载完毕 开始加载 ...',
    'install.already': '§6插件 §b{name} §6版本 §3{version} §c已安装在服务器 §3更新请用 update 命令!',
    'install.finish': '§6插件 §b{name} §6版本 §3{version} §a安装成功!',
    'update.finish': '§6插件 §b{name} §6版本 §3{version} §a更新完成!',
    'update.tip': '§6插件 §b{name} §a更新完成 §6请使用 §areload §6命令重载生效!',
    'upgrade.confirm': '§6您正在尝试更新 §bMiaoScript §c核心 §6请执行 §b/mpm §aupgrade §cconfirm §6确认执行!',
    'upgrade.start': '§6开始§a更新 §bMiaoScript §6核心 §c正在清理 node_modules 请稍候...',
    'upgrade.failed': '§6尝试热更新 §bMiaoScript §c核心 §4失败! §6请重启服务器完成更新...',
    'deploy.token.not.exists': '§4请先配置发布Token!',
    'deploy.success': '§6插件 §b{name} §6版本 §3{version} §a发布成功! §6服务器返回: §a{msg}',
    'deploy.fail': '§6插件 §b{name} §6版本 §3{version} §c发布失败! §6服务器返回: §c{msg}',
    'prun.script': '§6指定插件:§b {name}',
    'run.script': '§b运行脚本:§r {script}',
    'run.result': '§a返回结果:§r {result}',
    'run.noresult': '§4没有返回结果!',
};
var fallbackMap = langMap;
var FakeSender = /** @class */ (function () {
    function FakeSender(name, plugin, superclass) {
        var _this_1 = this;
        this.name = name;
        this.plugin = plugin;
        var FakeSenderAdapter = Java.extend(superclass, {
            getName: function () { return _this_1.name; },
            isOp: function () { return true; },
            hasPermission: function () { return true; },
            sendMessage: function (message) { return _this_1.sendMessage(message); }
        });
        this._proxy = new FakeSenderAdapter();
    }
    FakeSender.prototype.sendMessage = function (message) {
        return this.plugin.sendBungeeCordMessage(this.name, "\u00A76[\u00A73BPM\u00A76][\u00A7a" + this.plugin.serverName + "\u00A76] " + message);
    };
    FakeSender.prototype.getHandler = function () {
        return this._proxy;
    };
    return FakeSender;
}());
var BukkitFakeSender = /** @class */ (function (_super) {
    tslib_1.__extends(BukkitFakeSender, _super);
    function BukkitFakeSender(name, plugin) {
        return _super.call(this, name, plugin, Java.type('org.bukkit.command.CommandSender')) || this;
    }
    return BukkitFakeSender;
}(FakeSender));
var SpongeFakeSender = /** @class */ (function (_super) {
    tslib_1.__extends(SpongeFakeSender, _super);
    function SpongeFakeSender(name, plugin) {
        return _super.call(this, name, plugin, Java.type('org.spongepowered.api.command.CommandSource')) || this;
    }
    SpongeFakeSender.prototype.sendMessage = function (message) {
        return _super.prototype.sendMessage.call(this, message.content);
    };
    return SpongeFakeSender;
}(FakeSender));
var MiaoScriptPackageManager = /** @class */ (function (_super) {
    tslib_1.__extends(MiaoScriptPackageManager, _super);
    function MiaoScriptPackageManager() {
        var _this_1 = _super !== null && _super.apply(this, arguments) || this;
        _this_1.packageCache = [];
        _this_1.packageNameCache = [];
        _this_1.isBungeeCord = false;
        return _this_1;
    }
    MiaoScriptPackageManager.prototype.load = function () {
        this.translate = new i18n_1.Translate({
            langMap: langMap,
            fallbackMap: fallbackMap
        });
        this.updateRepo(this.server.getConsoleSender());
    };
    MiaoScriptPackageManager.prototype.serverEnbale = function () {
        var _this_1 = this;
        var _a;
        this.channelOff = (_a = this.channel) === null || _a === void 0 ? void 0 : _a.listen(this, 'BungeeCord', function (data) {
            var input = _this_1.ByteStreams.newDataInput(data);
            var subChannel = input.readUTF();
            switch (subChannel) {
                case "GetServer":
                    _this_1.isBungeeCord = true;
                    _this_1.serverName = input.readUTF();
                    break;
                case "MiaoScriptPackageManager":
                    _this_1.readForward(input);
                    break;
            }
        });
        var players = this.server.getOnlinePlayers();
        if (players.length)
            this.bungeeCordDetect(players[0]);
    };
    MiaoScriptPackageManager.prototype.serverDisable = function () {
        var _a;
        (_a = this.channelOff) === null || _a === void 0 ? void 0 : _a.off();
    };
    MiaoScriptPackageManager.prototype.bungeeCordDetect = function (player) {
        if (player) {
            this.bungee.for(player).getServer().send();
        }
    };
    MiaoScriptPackageManager.prototype.bungeeCordForward = function (player, command) {
        if (player) {
            this.bungee.for(player).forward("ALL", "MiaoScriptPackageManager", command).send();
        }
    };
    MiaoScriptPackageManager.prototype.readForward = function (input) {
        var _this_1 = this;
        var _a, _b;
        var message = JSON.parse(input.readUTF());
        var fakeSender = this.getProxySender(message.sender);
        this.taskManager.create(function () { return _this_1.main(fakeSender, message.command, message.args); }).async().submit();
        this.logger.sender(fakeSender, "\u00A76\u547D\u4EE4 \u00A7b/mspm " + ((_b = (_a = message.args) === null || _a === void 0 ? void 0 : _a.join) === null || _b === void 0 ? void 0 : _b.call(_a, ' ')) + " \u00A7a\u6267\u884C\u6210\u529F!");
    };
    MiaoScriptPackageManager.prototype.getProxySender = function (name) {
        switch (this.serverType) {
            case api_1.constants.ServerType.Bukkit:
                return new BukkitFakeSender(name, this).getHandler();
            case api_1.constants.ServerType.Sponge:
                return new SpongeFakeSender(name, this).getHandler();
            default:
                return this.server.getConsoleSender();
        }
    };
    MiaoScriptPackageManager.prototype.PlayerJoinEvent = function (event) {
        this.bungeeCordDetect(event.getPlayer());
        if (event.getPlayer().isOp()) {
            this.updateRepo(event.getPlayer());
        }
    };
    MiaoScriptPackageManager.prototype.ClientConnectionEvent$Join = function (event) {
        this.bungeeCordDetect(event.getTargetEntity());
        if (event.getTargetEntity().hasPermission('ms.mpm.admin')) {
            this.updateRepo(event.getTargetEntity());
        }
    };
    MiaoScriptPackageManager.prototype.sendBungeeCordMessage = function (sender, message) {
        var players = this.server.getOnlinePlayers();
        if (players.length) {
            this.bungee.for(players[0]).message(sender, message).send();
        }
    };
    MiaoScriptPackageManager.prototype.disable = function () {
        var _a;
        (_a = this.channelOff) === null || _a === void 0 ? void 0 : _a.off();
    };
    MiaoScriptPackageManager.prototype.gmspm = function (sender, command, args) {
        var _this_1 = this;
        var _a;
        if (!sender.hasPermission('mspm.admin')) {
            return this.i18n(sender, 'main.command.no.permission');
        }
        if (!this.isBungeeCord)
            return this.logger.sender(sender, '§c当前服务器尚未检测到 BungeeCord 链接...');
        this.taskManager.create(function () { return _this_1.main(sender, command, args); }).async().submit();
        this.bungeeCordForward(sender, { sender: sender.getName(), command: command, args: args });
        this.logger.sender(sender, "\u00A76[\u00A73BPM\u00A76][\u00A7a" + this.serverName + "\u00A76] \u00A76\u547D\u4EE4 \u00A7b/mspm " + ((_a = args.join) === null || _a === void 0 ? void 0 : _a.call(args, ' ')) + " \u00A7a\u53D1\u5E03\u6210\u529F!");
    };
    MiaoScriptPackageManager.prototype.bungeemspm = function (sender, command, args) {
        var _this_1 = this;
        if (!sender.hasPermission('mspm.admin')) {
            return this.i18n(sender, 'main.command.no.permission');
        }
        this.taskManager.create(function () { return _this_1.main(sender, command, args); }).async().submit();
    };
    MiaoScriptPackageManager.prototype.mspm = function (sender, command, args) {
        var _this_1 = this;
        if (!sender.hasPermission('mspm.admin')) {
            return this.i18n(sender, 'main.command.no.permission');
        }
        this.taskManager.create(function () { return _this_1.main(sender, command, args); }).async().submit();
    };
    MiaoScriptPackageManager.prototype.i18n = function (sender, name, params) {
        this.logger.sender(sender, this.translate.translate(name, params).split('\n'));
    };
    MiaoScriptPackageManager.prototype.main = function (sender, command, args) {
        var cmdKey = 'cmd' + (args[0] || 'help');
        if (!this[cmdKey]) {
            this.i18n(sender, 'main.command.not.exists', { command: args[0] });
            this.i18n(sender, 'main.command.help.tip', { command: command });
            return;
        }
        args.shift();
        this[cmdKey].apply(this, tslib_1.__spreadArray([sender], tslib_1.__read(args)));
    };
    MiaoScriptPackageManager.prototype.cmdhelp = function (sender) {
        this.logger.sender(sender, help);
    };
    MiaoScriptPackageManager.prototype.cmdinfo = function (sender) {
        this.logger.sender(sender, []);
    };
    MiaoScriptPackageManager.prototype.cmdsudo = function (sender, name) {
        var _this_1 = this;
        var args = [];
        for (var _i = 2; _i < arguments.length; _i++) {
            args[_i - 2] = arguments[_i];
        }
        this.taskManager.create(function () {
            var player = _this_1.server.getPlayer(name);
            if (!player) {
                return _this_1.logger.sender(sender, "\u00A74\u73A9\u5BB6 " + player.getName() + " \u4E0D\u5728\u7EBF\u6216\u4E0D\u5B58\u5728!");
            }
            var command = args.join(' ');
            _this_1.server.dispatchCommand(player, command);
            _this_1.logger.sender(sender, "\u00A76\u73A9\u5BB6 \u00A7a" + player.getName() + " \u00A76\u547D\u4EE4 \u00A7b" + command + " \u00A7a\u6267\u884C\u5B8C\u6210!");
        }).submit();
    };
    MiaoScriptPackageManager.prototype.cmdload = function (sender, name) {
        var pluginFile = fs.concat(__dirname + '', name);
        if (!fs.exists(pluginFile)) {
            this.i18n(sender, 'plugin.not.exists', { name: name + "(" + pluginFile + ")" });
            return;
        }
        this.pluginManager.loadFromFile(fs.file(pluginFile));
    };
    MiaoScriptPackageManager.prototype.cmdlist = function (sender, type) {
        var _this_1 = this;
        if (type === void 0) { type = 'cloud'; }
        if (type == "i" || type == "install") {
            this.i18n(sender, 'list.install.header');
            this.pluginManager.getPlugins().forEach(function (plugin) {
                _this_1.i18n(sender, 'list.install.body', tslib_1.__assign(tslib_1.__assign({}, plugin.description), { from: plugin.description.loadMetadata.type }));
            });
        }
        else {
            this.i18n(sender, 'list.header');
            for (var pkgName in this.packageCache) {
                this.i18n(sender, 'list.body', this.packageCache[pkgName]);
            }
        }
    };
    MiaoScriptPackageManager.prototype.cmdinstall = function (sender, name) {
        var _this_1 = this;
        if (!name) {
            return this.i18n(sender, 'plugin.name.empty');
        }
        if (this.pluginManager.getPlugins().has(name)) {
            this.i18n(sender, 'install.already', { name: name, version: this.pluginManager.getPlugins().get(name).description.version });
            return;
        }
        this.download(sender, name, false, function () {
            var plugin = _this_1.pluginManager.loadFromFile(fs.concat(root, _this_1.pluginFolder, name + '.js'));
            _this_1.i18n(sender, 'install.finish', { name: name, version: plugin.description.version });
        });
    };
    MiaoScriptPackageManager.prototype.cmdupdate = function (sender, name) {
        if (name) {
            this.update(sender, name);
        }
        else {
            this.updateRepo(sender);
        }
    };
    MiaoScriptPackageManager.prototype.cmdupgrade = function (sender, name, confirm) {
        var _this_1 = this;
        var _a;
        if (name == "system") {
            if (!confirm) {
                return this.i18n(sender, 'upgrade.confirm');
            }
            var enginePath = fs.path(fs.file(root, 'node_modules'));
            if (enginePath.startsWith(root)) {
                try {
                    this.i18n(sender, 'upgrade.start');
                    base.delete(enginePath);
                    // @ts-ignore
                    (_a = require.setUpgradeMode) === null || _a === void 0 ? void 0 : _a.call(require, true);
                    this.cmdrestart(sender);
                }
                catch (ex) {
                    if (global.debug) {
                        console.ex(ex);
                    }
                    if (fs.exists(enginePath)) {
                        this.i18n(sender, 'upgrade.failed');
                        fs.create(fs.file(root, 'upgrade'));
                    }
                }
            }
            return;
        }
        if (this.checkPlugin(sender, name)) {
            this.update(sender, name, function () { return _this_1.reload(sender, name); });
        }
    };
    MiaoScriptPackageManager.prototype.cmdunload = function (sender, name) {
        if (this.checkPlugin(sender, name)) {
            var plugin = this.pluginManager.getPlugins().get(name);
            this.i18n(sender, 'plugin.unload.start', { name: name, version: plugin.description.version });
            this.pluginManager.disable(plugin);
            this.i18n(sender, 'plugin.unload.finish', { name: name, version: plugin.description.version });
        }
    };
    MiaoScriptPackageManager.prototype.cmddelete = function (sender, name) {
        if (this.checkPlugin(sender, name)) {
            var plugin = this.pluginManager.getPlugins().get(name);
            this.i18n(sender, 'plugin.delete.start', { name: name, version: plugin.description.version });
            base.delete(plugin.description.source);
            this.i18n(sender, 'plugin.delete.finish', { name: name, version: plugin.description.version });
        }
    };
    MiaoScriptPackageManager.prototype.cmdreload = function (sender, name) {
        name = name || this.description.name;
        this.reload(sender, name);
    };
    MiaoScriptPackageManager.prototype.reload = function (sender, name) {
        if (this.checkPlugin(sender, name)) {
            var plugin = this.pluginManager.getPlugins().get(name);
            this.i18n(sender, 'plugin.reload.start', { name: name, version: plugin.description.version });
            this.pluginManager.reload(plugin);
            this.i18n(sender, 'plugin.reload.finish', { name: name, version: this.pluginManager.getPlugins().get(name).description.version });
        }
    };
    MiaoScriptPackageManager.prototype.checkPlugin = function (sender, name) {
        if (name && this.pluginManager.getPlugins().has(name)) {
            return true;
        }
        this.i18n(sender, 'plugin.not.exists', { name: name });
        return false;
    };
    MiaoScriptPackageManager.prototype.checkCloudPlugin = function (sender, name) {
        if (name && this.packageNameCache.includes(name)) {
            return true;
        }
        this.i18n(sender, 'cloud.not.exists', { name: name });
        return false;
    };
    MiaoScriptPackageManager.prototype.cmdrestart = function (sender) {
        var _this_1 = this;
        this.taskManager.callSyncMethod(function () {
            if (_this_1.serverType === "sponge") {
                _this_1.server.dispatchConsoleCommand('sponge plugins reload');
                return;
            }
            try {
                _this_1.logger.sender(sender, '§6Reloading §3MiaoScript Engine...');
                ScriptEngineContextHolder.disableEngine();
                Packages.java.lang.System.gc();
                if (ScriptEngineContextHolder.loadEngine) {
                    ScriptEngineContextHolder.loadEngine();
                }
                ScriptEngineContextHolder.enableEngine();
                _this_1.logger.sender(sender, '§3MiaoScript Engine §6Reload §aSuccessful...');
            }
            catch (ex) {
                _this_1.logger.sender(sender, "§3MiaoScript Engine §6Reload §cError! ERR: " + ex);
                _this_1.logger.sender(sender, _this_1.logger.stack(ex));
            }
        });
    };
    MiaoScriptPackageManager.prototype.cmdrun = function (sender) {
        var args = [];
        for (var _i = 1; _i < arguments.length; _i++) {
            args[_i - 1] = arguments[_i];
        }
        try {
            var script = args.join(' ');
            this.i18n(sender, 'run.script', { script: script });
            var result = this.runCode(script, sender, this);
            this.i18n(sender, 'run.result', { result: result == undefined ? this.translate.translate('run.noresult') : result + '' });
        }
        catch (ex) {
            this.logger.sender(sender, this.logger.stack(ex));
        }
    };
    MiaoScriptPackageManager.prototype.cmdprun = function (sender, name) {
        var args = [];
        for (var _i = 2; _i < arguments.length; _i++) {
            args[_i - 2] = arguments[_i];
        }
        try {
            if (!this.pluginManager.getPlugins().has(name)) {
                return this.logger.sender(sender, "\u00A74\u63D2\u4EF6 \u00A7c" + name + " \u00A74\u4E0D\u5B58\u5728!");
            }
            var script = args.join(' ');
            this.i18n(sender, 'prun.script', { name: name });
            this.i18n(sender, 'run.script', { script: script });
            var result = this.runCode(script, sender, this.pluginManager.getPlugins().get(name));
            this.i18n(sender, 'run.result', { result: result == undefined ? this.translate.translate('run.noresult') : typeof result == "string" ? result : this.stringify(result) });
        }
        catch (ex) {
            this.logger.sender(sender, this.logger.stack(ex));
        }
    };
    MiaoScriptPackageManager.prototype.stringify = function (object) {
        var seen = [];
        return JSON.stringify(object, function (key, val) {
            if (typeof val == "object") {
                if (seen.indexOf(val) >= 0)
                    return;
                seen.push(val);
            }
            return val;
        });
    };
    MiaoScriptPackageManager.prototype.runCode = function (code, sender, _this) {
        var paramNames = [
            'sender',
            'reflect',
            'container',
            'pluginManager'
        ];
        var params = [
            sender,
            reflect,
            container_1.DefaultContainer,
            this.pluginManager
        ];
        var tfunc = new (Function.bind.apply(Function, tslib_1.__spreadArray(tslib_1.__spreadArray([void 0], tslib_1.__read(paramNames)), ["var api = require('@ccms/api');\nif (this.serverType == \"spring\") {\n    var dbm = container.get(api.database.DataBaseManager)\n    var db = dbm.getMainDatabase()\n    var df = base.getInstance().getAutowireCapableBeanFactory()\n}\nreturn eval(" + JSON.stringify(code) + ");"])))();
        return tfunc.apply(_this, params);
    };
    MiaoScriptPackageManager.prototype.cmddeploy = function (sender, name, changelog) {
        var _this_1 = this;
        if (changelog === void 0) { changelog = ''; }
        if (!process.env.AccessToken) {
            return this.i18n(sender, 'deploy.token.not.exists');
        }
        this.taskManager.create(function () {
            if (_this_1.checkPlugin(sender, name)) {
                var plugin = _this_1.pluginManager.getPlugins().get(name);
                var result = http_1.default.post("http://ms.yumc.pw/api/plugin/deploy?access_token=" + process.env.AccessToken, {
                    name: name,
                    author: plugin.description.author,
                    version: plugin.description.version,
                    source: base.read((plugin.description.source || plugin.description.loadMetadata.file).toString()),
                    changelog: changelog.replace('&', '§')
                });
                _this_1.i18n(sender, result.code == 200 ? 'deploy.success' : 'deploy.fail', { name: name, version: plugin.description.version, msg: result.msg });
            }
        }).async().submit();
    };
    MiaoScriptPackageManager.prototype.update = function (sender, name, callback) {
        var _this_1 = this;
        if (this.checkCloudPlugin(sender, name)) {
            this.download(sender, name, true, function () {
                _this_1.i18n(sender, 'update.finish', { name: name, version: _this_1.packageCache[name].version });
                if (callback) {
                    callback();
                }
                else {
                    _this_1.i18n(sender, 'update.tip', { name: name, version: _this_1.packageCache[name].version });
                }
            });
        }
    };
    MiaoScriptPackageManager.prototype.tabmspm = function (_sender, _command, args) {
        if (args.length === 1) {
            return ['list', 'install', 'update', 'load', 'unload', 'upgrade', 'reload', 'restart', 'run', 'prun', 'sudo', 'help', 'create', 'deploy'];
        }
        if (args.length > 1) {
            switch (args[0]) {
                case "list":
                    return ["install", "cloud"];
                case "install":
                    return this.packageNameCache;
                case "upgrade":
                    if (args.length == 2)
                        return tslib_1.__spreadArray(["system"], tslib_1.__read(this.pluginManager.getPlugins().keys()));
                    if (args.length == 3 && args[1] == "system")
                        return ["confirm"];
                    return [];
                case "prun":
                    if (args.length == 2)
                        return tslib_1.__spreadArray([], tslib_1.__read(this.pluginManager.getPlugins().keys()));
                    return [];
                case "sudo":
                    if (args.length == 2)
                        return Java.from(this.server.getOnlinePlayers()).map(function (p) { return p.getName(); });
                    return [];
                case "update":
                case "load":
                case "unload":
                case "reload":
                case "deploy":
                    return tslib_1.__spreadArray([], tslib_1.__read(this.pluginManager.getPlugins().keys()));
            }
        }
    };
    MiaoScriptPackageManager.prototype.updateRepo = function (sender) {
        var _this_1 = this;
        this.taskManager.create(function () {
            var e_1, _a;
            var result = http_1.default.get('http://ms.yumc.pw/api/plugin/list');
            try {
                for (var _b = tslib_1.__values(result.data), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var pl = _c.value;
                    _this_1.packageCache[pl.name] = pl;
                }
            }
            catch (e_1_1) { e_1 = { error: e_1_1 }; }
            finally {
                try {
                    if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
                }
                finally { if (e_1) throw e_1.error; }
            }
            _this_1.packageNameCache = Object.keys(_this_1.packageCache);
            _this_1.i18n(sender, 'cloud.update.finish', { length: _this_1.packageNameCache.length });
            var updateCount = 0;
            _this_1.pluginManager.getPlugins().forEach(function (p) {
                var cloudPlugin = _this_1.packageCache[p.description.name];
                //§6插件名称: §b{name}\n§6版本: §a{version}\n§6作者: §3{author}\§6更新时间: §9{updated_at}
                if (cloudPlugin && cloudPlugin.version != p.description.version) {
                    _this_1.i18n(sender, 'cloud.update.exists', {
                        name: p.description.name,
                        new_version: cloudPlugin.version,
                        old_version: p.description.version,
                        changelog: cloudPlugin.changelog || ''
                    });
                    updateCount++;
                }
            });
            if (updateCount) {
                _this_1.i18n(sender, 'cloud.update.tip', { count: updateCount });
            }
        }).async().submit();
    };
    MiaoScriptPackageManager.prototype.download = function (sender, name, update, callback) {
        var _this_1 = this;
        this.taskManager.create(function () {
            var pluginPkg = _this_1.packageCache[name];
            _this_1.i18n(sender, 'download.start', { name: name, version: pluginPkg.version });
            _this_1.i18n(sender, 'download.url', { url: pluginPkg.url });
            var pluginFile = update ? fs.concat(root, _this_1.pluginFolder, 'update', name + '.js') : fs.concat(root, _this_1.pluginFolder, name + '.js');
            http_1.default.download(pluginPkg.url + '?t=' + Date.now(), pluginFile);
            _this_1.i18n(sender, 'download.finish', { name: name, version: pluginPkg.version });
            callback === null || callback === void 0 ? void 0 : callback();
        }).async().submit();
    };
    tslib_1.__decorate([
        container_1.Autowired(),
        tslib_1.__metadata("design:type", api_1.plugin.PluginManager)
    ], MiaoScriptPackageManager.prototype, "pluginManager", void 0);
    tslib_1.__decorate([
        container_1.Autowired(),
        tslib_1.__metadata("design:type", api_1.task.TaskManager)
    ], MiaoScriptPackageManager.prototype, "taskManager", void 0);
    tslib_1.__decorate([
        container_1.Autowired(api_1.server.ServerType),
        tslib_1.__metadata("design:type", String)
    ], MiaoScriptPackageManager.prototype, "serverType", void 0);
    tslib_1.__decorate([
        container_1.Autowired(),
        tslib_1.__metadata("design:type", api_1.server.Server)
    ], MiaoScriptPackageManager.prototype, "server", void 0);
    tslib_1.__decorate([
        container_1.Autowired(api_1.plugin.PluginFolder),
        tslib_1.__metadata("design:type", String)
    ], MiaoScriptPackageManager.prototype, "pluginFolder", void 0);
    tslib_1.__decorate([
        container_1.Autowired(),
        tslib_1.__metadata("design:type", api_1.channel.Channel)
    ], MiaoScriptPackageManager.prototype, "channel", void 0);
    tslib_1.__decorate([
        container_1.Autowired(),
        tslib_1.__metadata("design:type", api_1.proxy.BungeeCord)
    ], MiaoScriptPackageManager.prototype, "bungee", void 0);
    tslib_1.__decorate([
        container_1.JSClass('com.google.common.io.ByteStreams'),
        tslib_1.__metadata("design:type", Object)
    ], MiaoScriptPackageManager.prototype, "ByteStreams", void 0);
    tslib_1.__decorate([
        plugin_1.enable({ servers: [api_1.constants.ServerType.Bukkit, api_1.constants.ServerType.Sponge] }),
        tslib_1.__metadata("design:type", Function),
        tslib_1.__metadata("design:paramtypes", []),
        tslib_1.__metadata("design:returntype", void 0)
    ], MiaoScriptPackageManager.prototype, "serverEnbale", null);
    tslib_1.__decorate([
        plugin_1.disable({ servers: [api_1.constants.ServerType.Bukkit, api_1.constants.ServerType.Sponge] }),
        tslib_1.__metadata("design:type", Function),
        tslib_1.__metadata("design:paramtypes", []),
        tslib_1.__metadata("design:returntype", void 0)
    ], MiaoScriptPackageManager.prototype, "serverDisable", null);
    tslib_1.__decorate([
        plugin_1.Listener({ servers: [api_1.constants.ServerType.Bukkit] }),
        tslib_1.__metadata("design:type", Function),
        tslib_1.__metadata("design:paramtypes", [org.bukkit.event.player.PlayerJoinEvent]),
        tslib_1.__metadata("design:returntype", void 0)
    ], MiaoScriptPackageManager.prototype, "PlayerJoinEvent", null);
    tslib_1.__decorate([
        plugin_1.Listener({ servers: [api_1.constants.ServerType.Sponge] }),
        tslib_1.__metadata("design:type", Function),
        tslib_1.__metadata("design:paramtypes", [Object]),
        tslib_1.__metadata("design:returntype", void 0)
    ], MiaoScriptPackageManager.prototype, "ClientConnectionEvent$Join", null);
    tslib_1.__decorate([
        plugin_1.Cmd({ servers: ["!" + api_1.constants.ServerType.Bungee] }),
        tslib_1.__metadata("design:type", Function),
        tslib_1.__metadata("design:paramtypes", [Object, String, Array]),
        tslib_1.__metadata("design:returntype", void 0)
    ], MiaoScriptPackageManager.prototype, "gmspm", null);
    tslib_1.__decorate([
        plugin_1.Cmd({ alias: ["bmspm"], servers: [api_1.constants.ServerType.Bungee] }),
        tslib_1.__metadata("design:type", Function),
        tslib_1.__metadata("design:paramtypes", [Object, String, Array]),
        tslib_1.__metadata("design:returntype", void 0)
    ], MiaoScriptPackageManager.prototype, "bungeemspm", null);
    tslib_1.__decorate([
        plugin_1.Cmd({ servers: ["!" + api_1.constants.ServerType.Bungee] }),
        tslib_1.__metadata("design:type", Function),
        tslib_1.__metadata("design:paramtypes", [Object, String, Array]),
        tslib_1.__metadata("design:returntype", void 0)
    ], MiaoScriptPackageManager.prototype, "mspm", null);
    tslib_1.__decorate([
        plugin_1.Tab({ alias: ['gmspm', 'bungeemspm'] }),
        tslib_1.__metadata("design:type", Function),
        tslib_1.__metadata("design:paramtypes", [Object, Object, Object]),
        tslib_1.__metadata("design:returntype", void 0)
    ], MiaoScriptPackageManager.prototype, "tabmspm", null);
    MiaoScriptPackageManager = tslib_1.__decorate([
        plugin_1.JSPlugin({ prefix: 'PM', version: '1.5.1', author: 'MiaoWoo', source: __filename })
    ], MiaoScriptPackageManager);
    return MiaoScriptPackageManager;
}(plugin_1.interfaces.Plugin));
exports.MiaoScriptPackageManager = MiaoScriptPackageManager;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiTWlhb1NjcmlwdFBhY2thZ2VNYW5hZ2VyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vc3JjL01pYW9TY3JpcHRQYWNrYWdlTWFuYWdlci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7O0FBQUEsaUNBQXdGO0FBQ3hGLG1DQUFzQztBQUN0Qyw2Q0FBbUY7QUFDbkYsdUNBQXdGO0FBRXhGLHlDQUEwQztBQUMxQyxtREFBb0Q7QUFDcEQsK0NBQXlDO0FBRXpDLElBQUksSUFBSSxHQUFHO0lBQ1AsNEVBQTRFO0lBQzVFLDJDQUEyQztJQUMzQywyQ0FBMkM7SUFDM0MsNENBQTRDO0lBQzVDLHNEQUFzRDtJQUN0RCw0Q0FBNEM7SUFDNUMscURBQXFEO0lBQ3JELGtEQUFrRDtJQUNsRCxpRUFBaUU7SUFDakUsc0RBQXNEO0lBQ3RELCtDQUErQztJQUMvQyx5Q0FBeUM7SUFDekMsdURBQXVEO0NBQzFELENBQUE7QUFFRCxJQUFJLE9BQU8sR0FBRztJQUNWLHlCQUF5QixFQUFFLHVCQUF1QjtJQUNsRCx1QkFBdUIsRUFBRSxtQ0FBbUM7SUFDNUQsNEJBQTRCLEVBQUUsY0FBYztJQUM1QyxxQkFBcUIsRUFBRSw4QkFBOEI7SUFDckQsbUJBQW1CLEVBQUUseUxBR1Q7SUFDWixhQUFhLEVBQUUsMkNBQTJDO0lBQzFELFdBQVcsRUFBRSwyTUFHTztJQUNwQixtQkFBbUIsRUFBRSxzQkFBc0I7SUFDM0MscUJBQXFCLEVBQUUsd0NBQXdDO0lBQy9ELHNCQUFzQixFQUFFLHVDQUF1QztJQUMvRCxxQkFBcUIsRUFBRSx3Q0FBd0M7SUFDL0Qsc0JBQXNCLEVBQUUsd0NBQXdDO0lBQ2hFLG1CQUFtQixFQUFFLFlBQVk7SUFDakMscUJBQXFCLEVBQUUseURBQXlEO0lBQ2hGLGtCQUFrQixFQUFFLHFEQUFxRDtJQUN6RSxxQkFBcUIsRUFBRSw0RUFBNEU7SUFDbkcsa0JBQWtCLEVBQUUsdU1BQWdFO0lBQ3BGLGdCQUFnQixFQUFFLHFDQUFxQztJQUN2RCxjQUFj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