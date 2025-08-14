function execute(player,itemStack,inventory,limitString){
  var result = player.hasPermission(limitString);
  if(!result){
	player.sendMessage("§6你需要有["+limitString+"]权限才可以使用该槽位")
  }
  return result;
}