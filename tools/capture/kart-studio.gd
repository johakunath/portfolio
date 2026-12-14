extends SceneTree
## Films real races of Toy Kart Racer with a free camera (started by kart.mjs). Lives outside the game and changes
## nothing in it: the game's own computer drivers race, this script only hides the race display, sets the cast,
## puts the karts at a starting point and saves the picture of its own camera.
var frame := 0
var game: Node
var race: Node
var view: SubViewport
var cam: Camera3D
var args := {}
var shot: Dictionary
var t := 0  # pictures since the karts were placed

func _process(_delta: float) -> bool:
	frame += 1
	if frame == 1:
		for a in OS.get_cmdline_user_args():
			if a.contains("="):
				var pair := a.trim_prefix("--").split("=", true, 1)
				args[pair[0]] = pair[1]
		shot = JSON.parse_string(FileAccess.get_file_as_string(args.shot))
		game = get_root().get_node("Game")
		game.save_enabled = false  # no times or settings are written
		game.set("_settings", ConfigFile.new())
		var all: Array = game.drivers.duplicate()
		game.drivers.clear()
		for id in str(args.cast).split(","):
			for d in all:
				if (d.resource_path as String).get_file() == id + ".tres": game.drivers.append(d)
		var karts := str(args.karts).split(",")
		game.karts = game.karts.filter(func(k): return karts.has((k.resource_path as String).get_file().get_basename()))
		change_scene_to_file("res://scenes/race.tscn")
		return false
	if frame < 6: return false
	if race == null: _set_up()
	if race.state == 0:
		race.set("_countdown", 0.0)
		return false
	var warm := int(shot.warm)
	if t >= warm + int(shot.n) + 1:
		quit(0)
		return true
	if t == 0: _place()
	for r in race.racers: race._ai_item_wait[r] = 1.0e9  # nobody uses an item: no bubble over a toy
	for b in shot.get("boost", []):
		if t == int(b[0]): race.racers[int(b[1])].kart.boost(1.2, 0.35)
	_aim(maxf(0.0, t - warm) / (float(shot.n) - 1.0))
	if t > warm:  # the picture on screen is the one of the frame before
		view.get_texture().get_image().save_jpg("%s/%s-%03d.jpg" % [args.out, shot.name, t - warm - 1], 0.95)
	t += 1
	return false

func _set_up() -> void:
	race = current_scene
	for c in race.get_children():
		if c is CanvasLayer: c.visible = false
	race.get_node("Screens").visible = false
	for v in race.find_children("*", "SubViewport", true, false): v.render_target_update_mode = SubViewport.UPDATE_DISABLED
	view = SubViewport.new()
	view.size = Vector2i(1920, 1200)
	view.msaa_3d = Viewport.MSAA_8X
	view.screen_space_aa = Viewport.SCREEN_SPACE_AA_SMAA
	view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	race.add_child(view)
	cam = Camera3D.new()
	cam.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	cam.cull_mask &= ~((1 << 12) | (1 << 13))
	cam.near = 0.15
	cam.far = 1500.0
	view.add_child(cam)
	cam.current = true

func _place() -> void:
	for i in race.racers.size():
		var r = race.racers[i]
		r.kart.marker.visible = false
		r.kart.auto_trick = true
		r.kart.place(race.track.transform_at(fposmod(float(shot.s) - float(shot.gaps[i]), race.track.length), float(shot.lats[i])))
		r.progress.snap_to(r.kart.ground_position())
		r.finished = false

func _aim(k: float) -> void:
	var track = race.track
	var middle := Vector3.ZERO
	var count := mini(int(shot.focus), race.racers.size())
	for i in count: middle += race.racers[i].kart.container.get_global_transform_interpolated().origin / count
	var e := k * k * (3.0 - 2.0 * k)
	var a: Array = shot.cam0
	var b: Array = shot.get("cam1", a)
	var v := func(i: int) -> float: return lerpf(float(a[i]), float(b[i]), e)
	var from: float = float(shot.s) if shot.get("fixed", false) else race.racers[0].progress.s()
	var eye: Vector3 = track.transform_at(fposmod(from + v.call(0), track.length), v.call(1), v.call(2)).origin
	var look := middle + Vector3(0, v.call(3), 0)
	if shot.has("at"):
		look = track.transform_at(fposmod(float(shot.at[0]), track.length), float(shot.at[1]), float(shot.at[2])).origin.lerp(look, float(shot.follow))
	cam.global_position = eye if t == 0 else cam.global_position.lerp(eye, 0.25)
	cam.look_at(look)
	cam.fov = v.call(4)
