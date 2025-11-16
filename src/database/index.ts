import { Player, Room, Game } from '../models/index.js';
import { WebSocket } from 'ws';

export const dbPlayers = new Map<string, Player>();

export const dbRooms = new Map<string, Room>();

export const dbGames = new Map<string, Game>();

export const dbConnections = new Map<string, WebSocket>();

export const dbConnectionsToClient = new Map<WebSocket, string>();
