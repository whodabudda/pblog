/* eslint no-console:0 */
// This file is automatically compiled by Webpack, along with any other files
// present in this directory. You're encouraged to place your actual application logic in
// a relevant structure within app/javascript and only use these pack files to reference
// that code so it'll be compiled.
//
// To reference this file, add <%= javascript_pack_tag 'application' %> to the appropriate
// layout file, like app/views/layouts/application.html.erb


// Uncomment to copy all static images under ../images to the output folder and reference
// them with the image_pack_tag helper in views (e.g <%= image_pack_tag 'rails.png' %>)
// or the `imagePath` JavaScript helper below.
//
// const images = require.context('../images', true)
// const imagePath = (name) => images(name, true)
//import "core-js/stable";  Rails7 may no longer need this
//import "regenerator-runtime/runtime";  Rails7 may no longer need this
//require("@rails/ujs").start()
//require("turbolinks").start()
//require("jquery") may already be loaded through environment.js
//require("tether")
//window.$ = $;

//window.jQuery = jQuery;
import JQuery from 'jquery';
window.$ = window.JQuery = JQuery;

import Rails from "@rails/ujs"
Rails.start()
// Turbo (replaces Turbolinks)
import "@hotwired/turbo-rails"

// ActiveStorage (if you use file uploads)
import * as ActiveStorage from "@rails/activestorage"
ActiveStorage.start()

import * as Popper from "@popperjs/core";
window.Popper = Popper;
import * as bootstrap from 'bootstrap'
//import 'bootstrap/dist/css/bootstrap.min.css'
import { Collapse,Dropdown, Modal } from 'bootstrap';
// Bootstrap - expose globally for js.erb files
window.bootstrap = bootstrap;

//import "tether"   probably not needed with Bootstrap 5, which doesn't depend on Tether
import "social-share-button"

// ActionCable channels
import "./channels"

// Your app code
//import "./stylesheets/welcome.css"
import "./pblog"
import "./sw_push"
import "./controllers"
console.log("application.js code loaded.")
