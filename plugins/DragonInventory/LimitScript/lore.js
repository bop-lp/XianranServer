var System = Java.type('java.lang.System');


function execute(player, itemStack, inventory, limitString){
  limitString = limitString.replaceAll("&","§");
  var lore = itemStack.getItemMeta().getLore();
  var result = lore != null && lore.contains(limitString);
  if(!result){
	player.sendMessage("§c该槽位需要Lore: "+limitString);
  }
  return result;
}


/*
// 用于调试输出消息
var System = Java.type('java.lang.System');


function execute(player, itemStack, inventory, limitString){
  // 将limit文本的<&>转化为<§>, 因为lore里的颜色符号是§
  limitString = limitString.replaceAll("&","§");
  // 在控制台输出limitString
  System.out.println(limitString);
  // 获取物品的lore
  var lore = itemStack.getItemMeta().getLore();
  // 判断当<lore 不等于 空> 且 <lore包含limitString>
  var result = lore != null && lore.contains(limitString);
  // 如果结果为false，则提示消息
  if(!result){
    // 给玩家发送消息, 注意颜色符号是§
	player.sendMessage("§c该槽位需要Lore: "+limitString);
  }
  // 返回结果
  return result;
}
*/