function execute(player, itemStack, inventory, limitString) {

    var itemSkinType = DragonAPI.static.getItemSkinType(itemStack);
    if (itemSkinType != null) {
        itemSkinType = itemSkinType.toLowerCase();
    }
    var result = itemSkinType === limitString;
    if (!result) {
        player.sendMessage("§c当前槽位需要时装类型: " + limitString + "  你的装备时装类型是: " + itemSkinType);
    }
    return result;
}
