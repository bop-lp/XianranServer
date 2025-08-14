function execute(player, itemStack, inventory, limitString) {

    var a = limitString.split(",")[0];
    var b = limitString.split(",")[1];

    var c = PlaceholderAPI.static.setPlaceholders(player, a);
    var d = PlaceholderAPI.static.setPlaceholders(player, b);

    var result = parseFloat(c) > parseFloat(d);
    if (!result) {
        player.sendMessage("§c你不满足条件: " + a + " > " + b);
    }
    return result;
}
