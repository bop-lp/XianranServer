"use strict";
/// <reference types="@javatypes/bungee-api" />
/// <reference types="@javatypes/bukkit-api" />
/// <reference types="@javatypes/sponge-api" />
Object.defineProperty(exports, "__esModule", { value: true });
exports.MiaoRobot = void 0;
var tslib_1 = require("tslib");
var events_1 = require("events");
var api_1 = require("@ccms/api");
var container_1 = require("@ccms/container");
var plugin_1 = require("@ccms/plugin");
var websocket_1 = require("@ccms/websocket");
var Thread = Java.type('java.lang.Thread');
var ChatColor = Java.type('org.bukkit.ChatColor');
var defaultConfig = {
    version: 1,
    address: '',
    token: '',
    group_id: '',
    admin_id: '',
    message: {
        connect: "MiaoRobot 机器人已上线 将会同步群和服务器的聊天...",
        join: "玩家: %player_name% 加入了服务器!",
        quit: "玩家: %player_name% 退出了服务器!",
        chat: "[服务器] %player_name%: ",
        group: "&6[&c服务器群&6] &b%sender_nickname%&6(&a%sender_user_id%&6)&r: "
    }
};
var Robot = /** @class */ (function (_super) {
    tslib_1.__extends(Robot, _super);
    function Robot(config) {
        var _this = _super.call(this) || this;
        _this.invokeCount = 1;
        _this.apiResultCache = [];
        _this.config = config;
        return _this;
    }
    Robot.prototype.sleep = function (ms) {
        Thread.sleep(ms);
    };
    Robot.prototype.invoke = function (action, params) {
        if (this.websocket.readyState != websocket_1.WebSocket.OPEN) {
            throw new Error('client not connect!');
        }
        var startTime = new Date().getTime();
        var request = { action: action, params: params, echo: this.invokeCount++ };
        this.websocket.send(JSON.stringify(request));
        while (startTime + this.config.timeout > new Date().getTime()) {
            if (this.apiResultCache[request.echo]) {
                var result = this.apiResultCache[request.echo];
                delete this.apiResultCache[request.echo];
                if ((result.status === "ok" && result.retcode !== 0) && (result.status === "async" && result !== 1)) {
                    throw Error("Invoke API Error! Response " + JSON.stringify(result));
                }
                return result.data;
            }
            this.sleep(50);
        }
        throw Error("Invoke API Timeout! Request " + JSON.stringify(request));
    };
    Robot.prototype.connect = function () {
        var _this = this;
        this.websocket = new websocket_1.WebSocket(this.config.address, '', { Authorization: "Bearer " + this.config.token });
        this.websocket.onopen = function () {
            _this.emit('connect');
        };
        this.websocket.onmessage = function (event) {
            var robotEvent = JSON.parse(event.data);
            if (robotEvent.post_type == "meta_event") {
                return;
            }
            if (robotEvent.post_type) {
                _this.emit(robotEvent.post_type, robotEvent);
            }
        };
        this.websocket.onclose = function (event) {
            _this.emit('close', event);
        };
        this.websocket.onerror = function (event) {
            _this.emit('error', event);
        };
    };
    Robot.prototype.disconnect = function (reason) {
        if (reason === void 0) { reason = ''; }
        if (this.websocket) {
            this.websocket.close(0, reason);
        }
    };
    Robot.prototype.sendGroupMessage = function (group_id, message) {
        this.websocket.send(JSON.stringify({
            action: "send_msg",
            params: { group_id: group_id, message: message }
        }));
    };
    Robot.prototype.sendPrivateMessage = function (user_id, message) {
        this.websocket.send(JSON.stringify({
            action: "send_msg",
            params: { user_id: user_id, message: message }
        }));
    };
    return Robot;
}(events_1.EventEmitter));
var MiaoRobot = /** @class */ (function (_super) {
    tslib_1.__extends(MiaoRobot, _super);
    function MiaoRobot() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this.config = defaultConfig;
        return _this;
    }
    MiaoRobot.prototype.load = function () {
        this.logger.prefix = '';
    };
    MiaoRobot.prototype.enable = function () {
        if (this.config.address && this.config.token) {
            this.cmdconnect(this.server.getConsoleSender());
            if (!this.config.group_id) {
                this.logger.console('§c机器人尚未配置绑定服务器群 部分功能将无法使用!');
            }
        }
        else {
            this.logger.console('§c机器人尚未配置 请参照帖子内容配置机器人!');
        }
    };
    MiaoRobot.prototype.disable = function () {
        if (this.robot) {
            this.cmdclose(this.server.getConsoleSender());
        }
    };
    MiaoRobot.prototype.mbot = function () { };
    MiaoRobot.prototype.cmdconnect = function (sender, address, token) {
        if (address === void 0) { address = this.config.address; }
        if (token === void 0) { token = this.config.token; }
        if (!address || !token) {
            return this.logger.sender(sender, '§4错误 请配置服务器地址和Token!');
        }
        this.cmdclose(sender);
        this.initRobot(sender);
    };
    MiaoRobot.prototype.initRobot = function (sender) {
        var _this = this;
        this.robot = new Robot(tslib_1.__assign(tslib_1.__assign({}, this.config), { timeout: 60 }));
        this.robot.on('connect', function () {
            _this.logger.sender(sender, '§a机器人连接成功!');
            if (_this.config.group_id && _this.config.message.connect) {
                _this.robot.sendGroupMessage(_this.config.group_id, _this.config.message.connect);
            }
        });
        this.robot.on('message', function (event) {
            if (event.message_type == "group" && event.group_id == _this.config.group_id) {
                var message_1 = event.message;
                message_1 = message_1.replace(/.*\[CQ:image\,file=(.*),url=(.*),.*]/g, '[图片]');
                message_1 = _this.config.message.group
                    .replace(/%sender_nickname%/g, event.sender.nickname)
                    .replace(/%sender_card%/g, event.sender.card)
                    .replace(/%sender_title%/g, event.sender.title)
                    .replace(/%sender_user_id%/g, event.sender.user_id) + message_1;
                message_1 = ChatColor.translateAlternateColorCodes('&', message_1);
                _this.server.getOnlinePlayers().forEach(function (p) { return _this.logger.sender(p, message_1); });
                _this.logger.console(message_1);
            }
        });
        this.robot.on('close', function () {
            _this.logger.sender(sender, '§c机器人已断开连接!');
        });
        this.robot.on('error', function (event) {
            _this.logger.sender(sender, '§c机器人连接异常: ' + event.error.message);
        });
        this.robot.connect();
    };
    MiaoRobot.prototype.cmdclose = function (sender) {
        if (this.robot) {
            this.robot.disconnect();
        }
    };
    MiaoRobot.prototype.cmdsend = function (sender, text) {
        this === null || this === void 0 ? void 0 : this.robot.sendGroupMessage(this.config.group_id, text);
        this.logger.sender(sender, '§a发送成功!');
    };
    MiaoRobot.prototype.tabmbot = function (_sender, _command, _args) {
        return [];
    };
    MiaoRobot.prototype.PlayerJoinEvent = function (event) {
        if (this.robot && this.config.group_id && this.config.message.join) {
            this.robot.sendGroupMessage(this.config.group_id, this.PlaceholderAPI.setPlaceholders(event.getPlayer(), this.config.message.join));
        }
    };
    MiaoRobot.prototype.PlayerQuitEvent = function (event) {
        if (this.robot && this.config.group_id && this.config.message.quit) {
            this.robot.sendGroupMessage(this.config.group_id, this.PlaceholderAPI.setPlaceholders(event.getPlayer(), this.config.message.quit));
        }
    };
    MiaoRobot.prototype.AsyncPlayerChatEvent = function (event) {
        if (this.robot && this.config.group_id && this.config.message.chat) {
            this.robot.sendGroupMessage(this.config.group_id, this.PlaceholderAPI.setPlaceholders(event.getPlayer(), this.config.message.chat) + event.getMessage());
        }
    };
    tslib_1.__decorate([
        container_1.Autowired(),
        tslib_1.__metadata("design:type", api_1.server.Server)
    ], MiaoRobot.prototype, "server", void 0);
    tslib_1.__decorate([
        container_1.JSClass('me.clip.placeholderapi.PlaceholderAPI'),
        tslib_1.__metadata("design:type", Object)
    ], MiaoRobot.prototype, "PlaceholderAPI", void 0);
    tslib_1.__decorate([
        plugin_1.Config(),
        tslib_1.__metadata("design:type", Object)
    ], MiaoRobot.prototype, "config", void 0);
    tslib_1.__decorate([
        plugin_1.Cmd({ autoMain: true }),
        tslib_1.__metadata("design:type", Function),
        tslib_1.__metadata("design:paramtypes", []),
        tslib_1.__metadata("design:returntype", void 0)
    ], MiaoRobot.prototype, "mbot", null);
    tslib_1.__decorate([
        plugin_1.Tab(),
        tslib_1.__metadata("design:type", Function),
        tslib_1.__metadata("design:paramtypes", [Object, String, Array]),
        tslib_1.__metadata("design:returntype", void 0)
    ], MiaoRobot.prototype, "tabmbot", null);
    tslib_1.__decorate([
        plugin_1.Listener(),
        tslib_1.__metadata("design:type", Function),
        tslib_1.__metadata("design:paramtypes", [org.bukkit.event.player.PlayerJoinEvent]),
        tslib_1.__metadata("design:returntype", void 0)
    ], MiaoRobot.prototype, "PlayerJoinEvent", null);
    tslib_1.__decorate([
        plugin_1.Listener(),
        tslib_1.__metadata("design:type", Function),
        tslib_1.__metadata("design:paramtypes", [org.bukkit.event.player.PlayerQuitEvent]),
        tslib_1.__metadata("design:returntype", void 0)
    ], MiaoRobot.prototype, "PlayerQuitEvent", null);
    tslib_1.__decorate([
        plugin_1.Listener(),
        tslib_1.__metadata("design:type", Function),
        tslib_1.__metadata("design:paramtypes", [org.bukkit.event.player.AsyncPlayerChatEvent]),
        tslib_1.__metadata("design:returntype", void 0)
    ], MiaoRobot.prototype, "AsyncPlayerChatEvent", null);
    MiaoRobot = tslib_1.__decorate([
        plugin_1.JSPlugin({ version: '1.0.0', author: 'MiaoWoo', servers: [api_1.constants.ServerType.Bukkit], source: __filename, nativeDepends: ['PlaceholderAPI'] })
    ], MiaoRobot);
    return MiaoRobot;
}(plugin_1.interfaces.Plugin));
exports.MiaoRobot = MiaoRobot;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiTWlhb1JvYm90LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vc3JjL01pYW9Sb2JvdC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUEsK0NBQStDO0FBQy9DLCtDQUErQztBQUMvQywrQ0FBK0M7Ozs7QUFFL0MsaUNBQXFDO0FBRXJDLGlDQUE2QztBQUM3Qyw2Q0FBb0Q7QUFDcEQsdUNBQTZGO0FBQzdGLDZDQUEyQztBQUUzQyxJQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsSUFBSSxDQUFDLGtCQUFrQixDQUFDLENBQUE7QUFDNUMsSUFBTSxTQUFTLEdBQUcsSUFBSSxDQUFDLElBQUksQ0FBQyxzQkFBc0IsQ0FBQyxDQUFBO0FBRW5ELElBQU0sYUFBYSxHQUFHO0lBQ2xCLE9BQU8sRUFBRSxDQUFDO0lBQ1YsT0FBTyxFQUFFLEVBQUU7SUFDWCxLQUFLLEVBQUUsRUFBRTtJQUNULFFBQVEsRUFBRSxFQUFFO0lBQ1osUUFBUSxFQUFFLEVBQUU7SUFDWixPQUFPLEVBQUU7UUFDTCxPQUFPLEVBQUUsa0NBQWtDO1FBQzNDLElBQUksRUFBRSwyQkFBMkI7UUFDakMsSUFBSSxFQUFFLDJCQUEyQjtRQUNqQyxJQUFJLEVBQUUsdUJBQXVCO1FBQzdCLEtBQUssRUFBRSw4REFBOEQ7S0FDeEU7Q0FDSixDQUFBO0FBY0Q7SUFBb0IsaUNBQVk7SUFRNUIsZUFBWSxNQUFtQjtRQUEvQixZQUNJLGlCQUFPLFNBRVY7UUFOTyxpQkFBVyxHQUFHLENBQUMsQ0FBQztRQUNoQixvQkFBYyxHQUFHLEVBQUUsQ0FBQztRQUl4QixLQUFJLENBQUMsTUFBTSxHQUFHLE1BQU0sQ0FBQTs7SUFDeEIsQ0FBQztJQUVELHFCQUFLLEdBQUwsVUFBTSxFQUFFO1FBQ0osTUFBTSxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUMsQ0FBQTtJQUNwQixDQUFDO0lBRUQsc0JBQU0sR0FBTixVQUFPLE1BQU0sRUFBRSxNQUFNO1FBQ2pCLElBQUksSUFBSSxDQUFDLFNBQVMsQ0FBQyxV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