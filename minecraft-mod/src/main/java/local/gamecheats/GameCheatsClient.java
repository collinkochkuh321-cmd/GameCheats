package local.gamecheats;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.minecraft.client.MinecraftClient;
import net.minecraft.entity.attribute.EntityAttributeInstance;
import net.minecraft.entity.attribute.EntityAttributes;
import net.minecraft.entity.player.PlayerAbilities;
import net.minecraft.world.GameMode;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executors;

public class GameCheatsClient implements ClientModInitializer {
    private static volatile boolean invincible, noHunger, fly, noFall, speed, jump, freezeTime, alwaysDay;
    private static volatile double speedMultiplier = 1.0;
    private static long frozenTime = -1;
    private static HttpServer server;

    @Override public void onInitializeClient() {
        startServer();
        ClientTickEvents.END_CLIENT_TICK.register(client -> tick(client));
    }

    private static void tick(MinecraftClient client) {
        if (client.player == null || client.world == null || client.interactionManager == null) return;
        // Apply only in local singleplayer worlds. Never modify multiplayer sessions.
        if (!client.isInSingleplayer()) return;
        var player = client.player;
        player.getAbilities().allowFlying = fly || client.interactionManager.getCurrentGameMode() == GameMode.CREATIVE || client.interactionManager.getCurrentGameMode() == GameMode.SPECTATOR;
        if (fly) player.getAbilities().flying = true;
        if (invincible) player.setHealth(player.getMaxHealth());
        if (noHunger) { player.getHungerManager().setFoodLevel(20); player.getHungerManager().setSaturationLevel(20.0f); }
        if (noFall) player.fallDistance = 0;
        EntityAttributeInstance movement = player.getAttributeInstance(EntityAttributes.GENERIC_MOVEMENT_SPEED);
        if (movement != null) movement.setBaseValue(speed ? 0.1 * speedMultiplier : 0.1);
        EntityAttributeInstance jumpBoost = player.getAttributeInstance(EntityAttributes.GENERIC_JUMP_STRENGTH);
        if (jumpBoost != null) jumpBoost.setBaseValue(jump ? 0.8 : 0.42);
        if (freezeTime) {
            if (frozenTime < 0) frozenTime = client.world.getTimeOfDay();
            client.world.setTimeOfDay(frozenTime);
        } else { frozenTime = -1; }
        if (alwaysDay) client.world.setTimeOfDay(1000);
    }

    private static void startServer() {
        try {
            server = HttpServer.create(new InetSocketAddress("127.0.0.1", 38471), 0);
            server.setExecutor(Executors.newSingleThreadExecutor(r -> { Thread t = new Thread(r, "GameCheats-Bridge"); t.setDaemon(true); return t; }));
            server.createContext("/status", ex -> respond(ex, "{\"ok\":true,\"version\":\"1.21.11\",\"world\":" + (MinecraftClient.getInstance().world != null && MinecraftClient.getInstance().isInSingleplayer()) + "}"));
            server.createContext("/cheat", ex -> {
                String b = read(ex);
                boolean value = b.contains("\"value\":true");
                if (b.contains("\"id\":\"invincible\"")) invincible=value;
                else if (b.contains("\"id\":\"no_hunger\"")) noHunger=value;
                else if (b.contains("\"id\":\"fly\"")) fly=value;
                else if (b.contains("\"id\":\"no_fall\"")) noFall=value;
                else if (b.contains("\"id\":\"speed\"")) speed=value;
                else if (b.contains("\"id\":\"jump\"")) jump=value;
                respond(ex, "{\"ok\":true}");
            });
            server.createContext("/world", ex -> {
                String b = read(ex); boolean value = b.contains("\"value\":true");
                if (b.contains("\"id\":\"freeze_time\"")) freezeTime=value;
                else if (b.contains("\"id\":\"always_day\"")) alwaysDay=value;
                respond(ex, "{\"ok\":true}");
            });
            server.createContext("/speed", ex -> {
                String b=read(ex); try { int p=b.indexOf(':'); speedMultiplier=Double.parseDouble(b.substring(p+1).replaceAll("[^0-9.].*","")); } catch(Exception ignored) {}
                respond(ex, "{\"ok\":true}");
            });
            server.start();
        } catch (IOException e) { System.err.println("[GameCheats] Could not start local bridge: " + e.getMessage()); }
    }
    private static String read(HttpExchange ex) throws IOException {
        String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
        return body;
    }
    private static void respond(HttpExchange ex, String json) throws IOException {
        byte[] bytes=json.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type","application/json; charset=utf-8");
        ex.getResponseHeaders().set("Access-Control-Allow-Origin","http://127.0.0.1");
        ex.sendResponseHeaders(200,bytes.length); ex.getResponseBody().write(bytes); ex.close();
    }
}